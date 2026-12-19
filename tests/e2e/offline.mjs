/**
 * Real offline PWA check (Playwright, real Chromium).
 *
 * build -> preview -> service worker active -> network cut -> reload ->
 * open a book -> turn a page -> finish it -> stars and progress must persist.
 *
 * Usage: npm run build && node tests/e2e/offline.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4185;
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
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });

  // 1) Online first load: finish onboarding, let the SW precache everything
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 15000 });
  await page.getByPlaceholder('اكتب اسمك هنا').fill('نور');
  await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 15000 });

  const swActive = await page
    .evaluate(() => navigator.serviceWorker.ready.then((reg) => Boolean(reg.active)))
    .catch(() => false);
  check('service worker active', swActive);
  await page.reload({ waitUntil: 'domcontentloaded' });
  const controlled = await page
    .waitForFunction(() => Boolean(navigator.serviceWorker.controller), { timeout: 10000 })
    .then(() => true)
    .catch(() => false);
  check('page controlled by the service worker', controlled);

  // 2) Cut the network and reload from the cache
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  const nav = page.getByRole('navigation', { name: 'التنقل السفلي' });
  const bootedOffline = await nav.waitFor({ timeout: 15000 }).then(() => true).catch(() => false);
  check('app boots offline', bootedOffline);

  // 3) Read a book offline: open, turn a page, finish
  const initialPoints = Number(
    ((await page.locator('#bobby-star-counter').textContent()) ?? '').match(/\d+/)?.[0] ?? 0,
  );
  await nav.getByRole('button', { name: 'المكتبة' }).click();
  await page.locator('main button[aria-label*=" — "]').first().click();
  const dots = page.getByRole('progressbar', { name: 'صفحات الكتاب' });
  const readerOpened = await dots.waitFor({ timeout: 15000 }).then(() => true).catch(() => false);
  check('lazy reader chunk loads offline', readerOpened);
  const startPage = await dots.getAttribute('aria-valuenow');
  await page.getByRole('button', { name: 'الصفحة التالية' }).click();
  check('page turns offline', Number(await dots.getAttribute('aria-valuenow')) === Number(startPage) + 1);

  for (let i = 0; i < 12; i += 1) {
    const next = page.getByRole('button', { name: 'الصفحة التالية' });
    if ((await next.count()) === 0 || (await next.isDisabled())) break;
    await next.click();
    await page.waitForTimeout(80);
  }
  await page.getByRole('button', { name: /أنهيت الكتاب/ }).click();
  const celebration = await page
    .getByRole('dialog')
    .waitFor({ timeout: 10000 })
    .then(() => true)
    .catch(() => false);
  check('completion overlay offline', celebration);

  await page.keyboard.press('Escape');
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'إنجازاتي' }).click();
  await page.getByRole('heading', { name: /إنجازاتي/ }).waitFor();
  const expectedPoints = String(initialPoints + 15).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const starsText = await page.locator('section[aria-label="ملخص الإنجازات"]').first().textContent();
  check(
    'stars saved offline',
    (starsText ?? '').includes(expectedPoints) && (starsText ?? '').includes('كتب مقروءة'),
    `${starsText ?? ''} (expected ${expectedPoints})`,
  );

  // 4) Progress survived a reload while still offline
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'إنجازاتي' }).click();
  await page.getByRole('heading', { name: /إنجازاتي/ }).waitFor();
  const afterReload = await page.locator('section[aria-label="ملخص الإنجازات"]').first().textContent();
  check(
    'stars persist after offline reload',
    (afterReload ?? '').includes(expectedPoints),
    afterReload ?? '',
  );

  check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
  await context.setOffline(false);
} finally {
  await browser.close();
  srv.kill('SIGKILL');
}

console.log(JSON.stringify(results, null, 2));
if (failures.length > 0) {
  console.error(`\nFAILED: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll offline checks passed.');
