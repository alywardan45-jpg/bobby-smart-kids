/**
 * Completion overlay check (Playwright, real Chromium).
 *
 * Covers: dialog a11y (aria-modal, focus, focus trap, Escape), star count-up,
 * FLIP star landing on the header counter, aria-live announcement, confetti
 * cleanup, and the already-read path (no stars, no flying star).
 *
 * Usage: npm run build && node tests/e2e/completion.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4183;
const BASE = `http://127.0.0.1:${PORT}`;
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
await new Promise((r) => setTimeout(r, 2500));

const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });

  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('heading', { name: /أهلاً! أنا بوبي/ })
    .or(page.getByRole('navigation', { name: 'التنقل السفلي' }))
    .first()
    .waitFor({ timeout: 15000 });
  if (await page.getByPlaceholder('اكتب اسمك هنا').count()) {
    await page.getByPlaceholder('اكتب اسمك هنا').fill('نور');
    await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
  }
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 15000 });

  const openFirstBook = async () => {
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
    await page.locator('main button[aria-label*=" — "]').first().click();
    await page.getByRole('progressbar', { name: 'صفحات الكتاب' }).waitFor({ timeout: 15000 });
  };

  const goToLastPage = async () => {
    for (let i = 0; i < 12; i += 1) {
      const next = page.getByRole('button', { name: 'الصفحة التالية' });
      if ((await next.count()) === 0 || (await next.isDisabled())) return;
      await next.click();
      await page.waitForTimeout(80);
    }
  };

  // ---------- First read: stars awarded ----------
  await openFirstBook();
  await goToLastPage();
  await page.evaluate(() => {
    window.__starLanded = false;
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (
          mutation.type === 'attributes' &&
          mutation.target instanceof Element &&
          mutation.target.classList.contains('star-received')
        ) {
          window.__starLanded = true;
        }
      }
    });
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });
  });
  await page.getByRole('button', { name: /أنهيت الكتاب/ }).click();

  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ timeout: 10000 });
  check('dialog aria-modal', (await dialog.getAttribute('aria-modal')) === 'true');
  check(
    'focus on the next-book action',
    (await page.evaluate(() => document.activeElement?.textContent ?? '')).includes('الكتاب اللي بعده'),
    await page.evaluate(() => document.activeElement?.textContent ?? ''),
  );

  const live = await dialog.locator('[role="status"]').first().textContent();
  check('aria-live announces 15 stars', (live ?? '').includes('كسبت ١٥ نجمة'), live ?? '');

  // Count-up reaches 15 (Arabic-Indic digits)
  const counted = await page
    .waitForFunction(
      () => {
        const h2 = document.querySelector('[role="dialog"] h2');
        return Boolean(h2 && h2.textContent?.includes('١٥'));
      },
      { timeout: 2000 },
    )
    .then(() => true)
    .catch(() => false);
  check('star count-up reaches 15', counted);

  // Flying star lands on the header counter (or the overlay chip)
  const starLanded = await page
    .waitForFunction(() => window.__starLanded === true, { timeout: 3000 })
    .then(() => true)
    .catch(() => false);
  check('FLIP star lands on the header counter', starLanded);

  // Focus trap: Tab cycles inside the dialog
  let trapped = true;
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press('Tab');
    trapped &&= await page.evaluate(
      () => Boolean(document.querySelector('[role="dialog"]')?.contains(document.activeElement)),
    );
  }
  check('focus stays trapped in the dialog', trapped);

  // Confetti removed from the DOM after the animation
  await page.waitForTimeout(3200);
  check('confetti cleaned up', (await page.locator('.confetti-piece').count()) === 0);

  // Escape closes the reader and returns to the library
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  check('Escape returns to the library', (await page.locator('main button[aria-label*=" — "]').count()) > 0);

  // ---------- Re-read: no stars, no flying star ----------
  await openFirstBook(); // saved progress opens it on the last page
  await page.evaluate(() => {
    window.__starLanded = false;
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (
          mutation.type === 'attributes' &&
          mutation.target instanceof Element &&
          mutation.target.classList.contains('star-received')
        ) {
          window.__starLanded = true;
        }
      }
    });
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });
  });
  await goToLastPage();
  await page.getByRole('button', { name: /أنهيت الكتاب|تمت القراءة/ }).click();
  const reDialog = page.getByRole('dialog');
  await reDialog.waitFor({ timeout: 10000 });
  const reText = (await reDialog.textContent()) ?? '';
  check('already-read message', reText.includes('أحسنت! قريته قبل كده'), reText.slice(0, 80));
  check('no confetti on re-read', (await page.locator('.confetti-piece').count()) === 0);
  await page.waitForTimeout(1500);
  check('no flying star on re-read', (await page.evaluate(() => window.__starLanded)) === false);

  // ---------- Reduced motion: instant number, no confetti, no flight ----------
  await page.keyboard.press('Escape');
  await reDialog.waitFor({ state: 'detached' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
  await page.locator('main button[aria-label*=" — "]').nth(1).click();
  await page.getByRole('progressbar', { name: 'صفحات الكتاب' }).waitFor({ timeout: 15000 });
  await page.evaluate(() => {
    window.__starLanded = false;
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (
          mutation.type === 'attributes' &&
          mutation.target instanceof Element &&
          mutation.target.classList.contains('star-received')
        ) {
          window.__starLanded = true;
        }
      }
    });
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  await goToLastPage();
  await page.getByRole('button', { name: /أنهيت الكتاب/ }).click();
  const reducedDialog = page.getByRole('dialog');
  await reducedDialog.waitFor({ timeout: 10000 });
  const reducedInstant = await page
    .waitForFunction(
      () => {
        const h2 = document.querySelector('[role="dialog"] h2');
        return Boolean(h2 && h2.textContent?.includes('١٥'));
      },
      { timeout: 500 },
    )
    .then(() => true)
    .catch(() => false);
  check('reduced motion: final number shown immediately', reducedInstant);
  check('reduced motion: no confetti', (await page.locator('.confetti-piece').count()) === 0);
  await page.waitForTimeout(1200);
  check('reduced motion: no flying star', (await page.evaluate(() => window.__starLanded)) === false);

  check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close();
  srv.kill('SIGKILL');
}

console.log(JSON.stringify(results, null, 2));
if (failures.length > 0) {
  console.error(`\nFAILED: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll completion checks passed.');
