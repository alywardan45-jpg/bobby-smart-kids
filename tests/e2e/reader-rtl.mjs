/**
 * Reader RTL/LTR + fixed-footer regression check (Playwright, real Chromium).
 *
 * Verifies:
 *  - the fixed reader footer stays inside the viewport after the enter animation
 *  - in AR: ArrowLeft = next, swipe right = next, directional icons mirrored
 *  - in EN: ArrowRight = next, swipe left = next
 *  - page-turn animation: flip >= 768px, slide on mobile, crossfade with reduced motion
 *
 * Usage: npm run build && node tests/e2e/reader-rtl.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4176;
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

const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox'],
});

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });

  const dotsValue = () =>
    page.getByRole('progressbar', { name: /صفحات الكتاب|Book pages/ }).getAttribute('aria-valuenow');

  const openBook = async () => {
    await page.getByRole('navigation', { name: /التنقل السفلي|Bottom navigation/ })
      .getByRole('button', { name: /المكتبة|Library/ })
      .click();
    const cover = page.locator('main button[aria-label*=" — "]').first();
    await cover.waitFor({ timeout: 15000 });
    await cover.click();
    await page.getByRole('progressbar', { name: /صفحات الكتاب|Book pages/ }).waitFor({ timeout: 15000 });
  };

  const closeBook = async () => {
    await page.getByRole('button', { name: /رجوع للمكتبة|Back to library/ }).first().click();
    await page.getByRole('progressbar', { name: /صفحات الكتاب|Book pages/ }).waitFor({ state: 'detached' });
  };

  const swipe = async (fromX, toX, y = 320) => {
    await page.mouse.move(fromX, y);
    await page.mouse.down();
    await page.mouse.move((fromX + toX) / 2, y, { steps: 4 });
    await page.mouse.move(toX, y, { steps: 4 });
    await page.mouse.up();
    await page.waitForTimeout(120);
  };

  // ---------- AR (default, mobile) ----------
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
  await openBook();

  check('dir is rtl', (await page.evaluate(() => document.documentElement.dir)) === 'rtl');

  await page.waitForTimeout(800); // let the route enter animation finish
  const footerBox = await page.locator('footer').first().boundingBox();
  const viewport = page.viewportSize();
  check(
    'fixed footer inside viewport',
    Boolean(footerBox && footerBox.y >= 0 && footerBox.y + footerBox.height <= viewport.height + 1),
    JSON.stringify({ footerBox, viewport }),
  );

  const start = Number(await dotsValue());
  await page.keyboard.press('ArrowLeft'); // next in RTL
  await page.waitForTimeout(150);
  check('AR ArrowLeft advances', Number(await dotsValue()) === start + 1);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(150);

  await swipe(120, 280); // swipe right = next in RTL
  check('AR swipe right advances', Number(await dotsValue()) === start + 1);

  const nextIconTransform = await page
    .getByRole('button', { name: 'الصفحة التالية' })
    .locator('.icon-dir')
    .evaluate((el) => getComputedStyle(el).transform);
  check('AR directional icon mirrored', nextIconTransform.startsWith('matrix(-1'), nextIconTransform);

  check(
    'mobile page turn uses slide',
    (await page.locator('.reader-turn').evaluate((el) => getComputedStyle(el).animationName)) === 'reader-slide',
  );
  const arTurnVars = await page
    .locator('.reader-turn-next')
    .evaluate((el) => ({
      x: getComputedStyle(el).getPropertyValue('--turn-x').trim(),
      rot: getComputedStyle(el).getPropertyValue('--turn-rot').trim(),
    }));
  check('AR turn mirrored', arTurnVars.x === '-28px' && arTurnVars.rot === '78deg', JSON.stringify(arTurnVars));

  // Reduced motion -> crossfade
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'الصفحة التالية' }).click();
  await page.waitForTimeout(60);
  check(
    'reduced motion uses crossfade',
    (await page.locator('.reader-turn').evaluate((el) => getComputedStyle(el).animationName)) ===
      'reader-crossfade',
  );
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  await closeBook();

  // ---------- EN (tablet 768 -> spread + flip) ----------
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole('button', { name: 'EN' }).click();
  await page.waitForTimeout(200);
  check('dir is ltr', (await page.evaluate(() => document.documentElement.dir)) === 'ltr');

  await openBook();
  await page.waitForTimeout(800);
  const enStart = Number(await dotsValue());
  await page.keyboard.press('ArrowRight'); // next in LTR
  await page.waitForTimeout(150);
  check('EN ArrowRight advances', Number(await dotsValue()) === enStart + 1);

  await swipe(280, 120); // swipe left = next in LTR
  check('EN swipe left advances', Number(await dotsValue()) === enStart + 2);

  check(
    'tablet page turn uses 3D flip',
    (await page.locator('.reader-turn').evaluate((el) => getComputedStyle(el).animationName)) === 'reader-flip',
  );
  const enTurnVars = await page
    .locator('.reader-turn-next')
    .evaluate((el) => ({
      x: getComputedStyle(el).getPropertyValue('--turn-x').trim(),
      rot: getComputedStyle(el).getPropertyValue('--turn-rot').trim(),
    }));
  check('EN turn mirrored', enTurnVars.x === '28px' && enTurnVars.rot === '-78deg', JSON.stringify(enTurnVars));

  check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));

  await page.screenshot({ path: 'test-results/e2e-screenshots/reader-en-tablet.png' });
  await browser.close();
} finally {
  srv.kill('SIGKILL');
}

console.log(JSON.stringify(results, null, 2));
if (failures.length > 0) {
  console.error(`\nFAILED: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll reader RTL/LTR checks passed.');
