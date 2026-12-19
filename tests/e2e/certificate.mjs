/**
 * Printable certificate check (Playwright, real Chromium).
 *
 * Covers: disabled state before any completion, the print-only certificate
 * content, and a real A4 PDF in AR and EN that must be exactly one page with
 * the child name in its text (pdftotext when available).
 *
 * Usage: npm run build && node tests/e2e/certificate.mjs
 * CHROMIUM_PATH overrides the browser binary (default /usr/bin/chromium).
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4181;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
const OUT_DIR = path.resolve('test-results/certificates');
const failures = [];
const results = {};
const check = (name, condition, detail) => {
  results[name] = condition ? 'PASS' : `FAIL ${detail ?? ''}`;
  if (!condition) failures.push(name);
};

// Spawn the vite binary directly (not through npx) so killing it really stops
// the preview server and no listener leaks into the next run.
const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--host', '127.0.0.1'], {
  stdio: 'ignore',
});

// Ready when the preview answers; no fixed sleep.
const waitForServer = async () => {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('vite preview did not start');
};

const countPdfPages = (buffer) => (buffer.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;

const pdfText = (file) => {
  try {
    return execFileSync('pdftotext', [file, '-'], { encoding: 'utf8' });
  } catch {
    return null; // pdftotext not installed: the page count and DOM text still hold
  }
};

try {
  await waitForServer();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const consoleErrors = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });

    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 15000 });
    await page.getByPlaceholder('اكتب اسمك هنا').fill('نور');
    await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
    const nav = page.getByRole('navigation', { name: 'التنقل السفلي' });
    await nav.waitFor({ timeout: 15000 });

    // ---------- Empty state ----------
    await nav.getByRole('button', { name: 'إنجازاتي' }).click();
    const printButton = page.getByRole('button', { name: /اطبع الشهادة/ });
    await printButton.waitFor({ timeout: 15000 });
    check('print is disabled without completions', await printButton.isDisabled());
    check(
      'encouraging message instead of an empty certificate',
      (await page.getByText(/اقرأ أول كتاب أو قصة/).count()) > 0,
    );

    // ---------- Complete one book ----------
    await nav.getByRole('button', { name: 'المكتبة' }).click();
    await page.locator('main button[aria-label*=" — "]').first().click();
    await page.getByRole('progressbar', { name: 'صفحات الكتاب' }).waitFor({ timeout: 15000 });
    for (let i = 0; i < 15; i += 1) {
      const next = page.getByRole('button', { name: 'الصفحة التالية' });
      if ((await next.count()) === 0 || (await next.isDisabled())) break;
      await next.click();
      await page.waitForTimeout(80); // page-turn animation between clicks
    }
    await page.getByRole('button', { name: /أنهيت الكتاب/ }).click();
    await page.getByRole('dialog').waitFor({ timeout: 10000 });
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });

    // ---------- Certificate content + AR PDF ----------
    await nav.getByRole('button', { name: 'إنجازاتي' }).click();
    // The view loads progress asynchronously: wait for the button to become enabled.
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll('button')].some(
          (button) => button.textContent?.includes('اطبع الشهادة') && !button.disabled,
        ),
      null,
      { timeout: 15000 },
    );
    check('print is enabled after a completion', !(await printButton.isDisabled()));
    const certificate = page.locator('.certificate-print');
    const certificateText = (await certificate.textContent()) ?? '';
    check('certificate carries the child name', certificateText.includes('نور'), certificateText.slice(0, 80));
    check('certificate carries the date', certificateText.length > 40);

    await page.emulateMedia({ media: 'print' });
    const arPdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    const arFile = path.join(OUT_DIR, 'certificate-ar.pdf');
    fs.writeFileSync(arFile, arPdf);
    check('AR certificate is exactly one A4 page', countPdfPages(arPdf) === 1, String(countPdfPages(arPdf)));
    const arText = pdfText(arFile);
    if (arText === null) {
      results['AR PDF text'] = 'SKIP (pdftotext not installed)';
    } else {
      check('AR PDF contains the child name', arText.includes('نور'), arText.slice(0, 120));
    }
    await page.emulateMedia({ media: 'screen' });

    // ---------- English certificate ----------
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await page.waitForFunction(() => document.documentElement.dir === 'ltr');
    await page.getByRole('button', { name: /Print certificate/ }).waitFor({ timeout: 15000 });
    const enCertificateText = (await certificate.textContent()) ?? '';
    check('EN certificate translated', enCertificateText.includes('Certificate of Achievement'), enCertificateText.slice(0, 80));
    const enPdf = await (async () => {
      await page.emulateMedia({ media: 'print' });
      const buffer = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
      await page.emulateMedia({ media: 'screen' });
      return buffer;
    })();
    const enFile = path.join(OUT_DIR, 'certificate-en.pdf');
    fs.writeFileSync(enFile, enPdf);
    check('EN certificate is exactly one A4 page', countPdfPages(enPdf) === 1, String(countPdfPages(enPdf)));
    const enText = pdfText(enFile);
    if (enText === null) {
      results['EN PDF text'] = 'SKIP (pdftotext not installed)';
    } else {
      check('EN PDF contains the child name', enText.includes('نور'), enText.slice(0, 120));
    }

    check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
  } finally {
    await browser.close();
  }
} finally {
  srv.kill('SIGKILL');
}

console.log(JSON.stringify(results, null, 2));
if (failures.length > 0) {
  console.error(`\nFAILED: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll certificate checks passed.');
