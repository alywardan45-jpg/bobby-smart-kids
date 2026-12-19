/**
 * Two-children data separation (Playwright, real Chromium).
 *
 * Child A reads a book, child B is added and reads another one, then we switch
 * back and forth: each keeps their own stars and completed books.
 *
 * Usage: npm run build && node tests/e2e/children.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { solveMathChallenge } from './helpers.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4187;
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
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 15000 });
  await page.getByPlaceholder('اكتب اسمك هنا').fill('سارة');
  await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
  const nav = page.getByRole('navigation', { name: 'التنقل السفلي' });
  await nav.waitFor({ timeout: 15000 });

  const headerPoints = async () => {
    const text = (await page.locator('#bobby-star-counter').textContent()) ?? '';
    return Number(text.match(/\d+/)?.[0] ?? 0);
  };

  const readFirstBook = async (index) => {
    await nav.getByRole('button', { name: 'المكتبة' }).click();
    await page.locator('main button[aria-label*=" — "]').nth(index).click();
    await page.getByRole('progressbar', { name: 'صفحات الكتاب' }).waitFor({ timeout: 15000 });
    for (let i = 0; i < 12; i += 1) {
      const next = page.getByRole('button', { name: 'الصفحة التالية' });
      if ((await next.count()) === 0 || (await next.isDisabled())) break;
      await next.click();
      await page.waitForTimeout(60);
    }
    await page.getByRole('button', { name: /أنهيت الكتاب|تمت القراءة/ }).click();
    await page.getByRole('dialog').waitFor({ timeout: 10000 });
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
  };

  const booksRead = async () => {
    await nav.getByRole('button', { name: 'إنجازاتي' }).click();
    await page.getByRole('heading', { name: /إنجازاتي/ }).waitFor();
    const text = await page.locator('section[aria-label="ملخص الإنجازات"]').first().textContent();
    // second stat card = books read
    return { text: text ?? '', points: await headerPoints() };
  };

  // Child A
  const aStart = await headerPoints();
  await readFirstBook(0);
  const aPoints = await headerPoints();
  check('child A earned +15', aPoints === aStart + 15, `${aStart} -> ${aPoints}`);

  const aStats = await booksRead();
  check('child A has 1 book', aStats.text.includes('١'), aStats.text);

  // Add child B through the parent dashboard
  await nav.getByRole('button', { name: 'الأهل' }).click();
  await solveMathChallenge(page, page.getByRole('dialog', { name: 'بوابة الأهل' }));
  await page.getByText('ملفات الأطفال').waitFor({ timeout: 15000 });
  await page.getByPlaceholder(/اسم طفل جديد/).fill('منى');
  await page.getByRole('button', { name: 'fox' }).click();
  await page.getByRole('button', { name: /إضافة طفل/ }).click();
  await page.waitForTimeout(400);
  check('new child starts at 0 stars', (await headerPoints()) === 0, String(await headerPoints()));

  // Child B reads a different book
  await readFirstBook(1);
  const bPoints = await headerPoints();
  check('child B earned +15', bPoints === 15, String(bPoints));

  // Switch back to A
  await page.getByRole('button', { name: /تبديل الطفل/ }).click();
  await page.getByRole('menuitem', { name: /سارة/ }).click();
  await page.waitForTimeout(300);
  const backToA = await booksRead();
  check('switching back keeps A stars', backToA.points === aPoints, `${backToA.points} vs ${aPoints}`);
  check('A still has 1 book (not mixed)', backToA.text.includes('١'), backToA.text);

  // Switch to B again
  await page.getByRole('button', { name: /تبديل الطفل/ }).click();
  await page.getByRole('menuitem', { name: /منى/ }).click();
  await page.waitForTimeout(300);
  const backToB = await booksRead();
  check('switching back keeps B stars', backToB.points === bPoints, `${backToB.points} vs ${bPoints}`);
  check('B still has 1 book (not mixed)', backToB.text.includes('١'), backToB.text);
} finally {
  await browser.close();
  srv.kill('SIGKILL');
}

console.log(JSON.stringify(results, null, 2));
if (failures.length > 0) {
  console.error(`\nFAILED: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll child separation checks passed.');
