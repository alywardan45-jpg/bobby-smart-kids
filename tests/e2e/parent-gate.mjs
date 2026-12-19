/**
 * Step 10 — Parent gate (arithmetic challenge) and dashboard safety E2E.
 *
 * Covers:
 *  - parent gate asks a fresh localized arithmetic question (AR digits / EN digits)
 *  - wrong answer shows an inline error and rotates the question
 *  - cancel returns to the gate card; reopening works
 *  - solve (Arabic-Indic input) unlocks the dashboard + SVG skills chart
 *  - last remaining child cannot be deleted
 *  - add / rename / delete child through the UI (with confirmation + math gate)
 *  - JSON export contains child profiles
 *  - corrupted JSON import shows a clear error and keeps existing data
 *  - switching to EN re-locks the dashboard behind an English math gate
 *
 * Usage: npm run build && node tests/e2e/parent-gate.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readMathQuestion, solveMathChallenge } from './helpers.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4188;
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
const consoleErrors = [];
const corruptPath = path.join(os.tmpdir(), `bobby-e2e-corrupt-${Date.now()}.json`);
fs.writeFileSync(corruptPath, '{ this is not valid json', 'utf8');

try {
  const page = await browser.newPage({ viewport: { width: 768, height: 1024 } });
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(`console: ${m.text()}`);
  });

  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 15000 });
  await page.getByPlaceholder('اكتب اسمك هنا').fill('ليلى');
  await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
  const nav = page.getByRole('navigation', { name: 'التنقل السفلي' });
  await nav.waitFor({ timeout: 15000 });

  // Enter parent route → math gate opens immediately
  await nav.getByRole('button', { name: 'الأهل' }).click();
  const gate = page.getByRole('dialog', { name: 'بوابة الأهل' });
  await gate.waitFor({ timeout: 15000 });
  const first = await readMathQuestion(gate);
  check('AR gate uses Arabic-Indic digits', /[٠-٩]/.test(first.raw) && !/[0-9]/.test(first.raw), first.raw);
  check('AR gate renders a valid arithmetic question', Number.isFinite(first.answer), first.raw);

  // Wrong answer: inline error + fresh question (two rotations so collision is negligible)
  await gate.locator('input').fill('999');
  await gate.getByRole('button', { name: 'تأكيد' }).click();
  await gate.getByRole('alert').waitFor({ timeout: 5000 });
  const errorText = (await gate.getByRole('alert').textContent()) ?? '';
  check('wrong answer shows clear error', /الإجابة مش صح/.test(errorText), errorText);
  check('wrong answer keeps dashboard locked', !(await page.getByRole('heading', { name: /لوحة تحكم ولي الأمر/ }).isVisible().catch(() => false)));
  const second = await readMathQuestion(gate);
  await gate.locator('input').fill('999');
  await gate.getByRole('button', { name: 'تأكيد' }).click();
  await gate.getByRole('alert').waitFor({ timeout: 5000 });
  const third = await readMathQuestion(gate);
  check('wrong answers rotate the question', new Set([first.raw, second.raw, third.raw]).size > 1, [first.raw, second.raw, third.raw].join(' | '));

  // Cancel closes the sheet; gate card remains and can reopen
  await gate.getByRole('button', { name: 'إلغاء' }).first().click();
  await gate.waitFor({ state: 'detached', timeout: 5000 });
  const openBtn = page.getByRole('button', { name: 'فتح بوابة الأهل' });
  check('cancel leaves the gate card', await openBtn.isVisible());
  await openBtn.click();
  await gate.waitFor({ timeout: 5000 });
  await readMathQuestion(gate);

  // Solve with Arabic-Indic digits → dashboard unlocks
  await solveMathChallenge(page, gate, { arabicDigits: true });
  await page.getByRole('heading', { name: /لوحة تحكم ولي الأمر/ }).waitFor({ timeout: 15000 });
  check('correct answer unlocks dashboard', true);
  await page.getByRole('img', { name: /مهارات ليلى/ }).waitFor({ timeout: 10000 });
  const chartText = (await page.getByRole('img', { name: /مهارات ليلى/ }).getAttribute('aria-label')) ?? '';
  check('skills SVG chart is present and labelled', /القراءة والفهم/.test(chartText) && /%/.test(chartText), chartText);

  // Last remaining child cannot be deleted
  const deleteButtons = () => page.getByRole('button', { name: /^حذف / });
  check('single child delete is disabled', (await deleteButtons().count()) === 1 && (await deleteButtons().first().isDisabled()));

  // Add child
  await page.getByLabel('اسم طفل جديد').fill('سامي');
  await page.getByLabel('الفئة العمرية').selectOption('4-6');
  await page.getByRole('button', { name: 'fox', exact: true }).click();
  await page.getByRole('button', { name: /إضافة طفل/ }).click();
  await page.getByRole('button', { name: /سامي/ }).first().waitFor({ timeout: 10000 });
  check('add child adds a profile', (await deleteButtons().count()) === 2, String(await deleteButtons().count()));

  // Rename child
  await page.getByRole('button', { name: 'تعديل اسم سامي' }).click();
  await page.getByLabel('اسم الطفل').fill('سامي٢');
  await page.getByRole('button', { name: 'حفظ', exact: true }).click();
  await page.getByRole('button', { name: 'حذف سامي٢' }).waitFor({ timeout: 10000 });
  check('rename child persists', true);

  // Delete child → confirm sheet → math gate → deleted
  await page.getByRole('button', { name: 'حذف سامي٢' }).click();
  const confirmSheet = page.getByRole('dialog', { name: 'تأكيد الحذف' });
  await confirmSheet.waitFor({ timeout: 10000 });
  const confirmText = (await confirmSheet.textContent()) ?? '';
  check('delete confirmation names the child', confirmText.includes('سامي٢') && /مفيش رجوع/.test(confirmText), confirmText);
  await confirmSheet.getByRole('button', { name: 'امسح بيانات سامي٢' }).click();
  const deleteGate = page.getByRole('dialog', { name: 'تأكيد حذف ملف الطفل' });
  await solveMathChallenge(page, deleteGate);
  await page.getByRole('status').filter({ hasText: 'تم مسح بيانات الطفل' }).waitFor({ timeout: 10000 });
  check('deleted child disappears', (await page.getByRole('button', { name: /سامي٢/ }).count()) === 0);
  check('remaining child is protected again', (await deleteButtons().count()) === 1 && (await deleteButtons().first().isDisabled()));

  // Export JSON includes child profiles
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /تصدير JSON/ }).click();
  const download = await downloadPromise;
  const downloadPath = await download.path();
  const backup = JSON.parse(fs.readFileSync(downloadPath, 'utf8'));
  const exportedChildren = backup?.data?.children ?? [];
  check('JSON export includes children', exportedChildren.some((c) => c.name === 'ليلى'), JSON.stringify(exportedChildren.map((c) => c.name)));

  // Corrupted JSON import → math gate → clear error, data untouched
  await page.locator('input[type="file"]').setInputFiles(corruptPath);
  const restoreGate = page.getByRole('dialog', { name: 'تأكيد استعادة النسخة' });
  await solveMathChallenge(page, restoreGate);
  const importAlert = page.getByRole('alert').filter({ hasText: 'ملف JSON تالف' });
  await importAlert.waitFor({ timeout: 10000 });
  check('corrupted JSON import shows clear error', true);
  check('corrupted JSON import keeps children', (await page.getByRole('button', { name: /ليلى/ }).count()) >= 1 && (await deleteButtons().count()) === 1);

  // Leave parent route and switch to EN, then re-enter: fresh English gate
  await nav.getByRole('button', { name: 'المكتبة' }).click();
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await page.waitForTimeout(300);
  const dir = await page.evaluate(() => document.documentElement.dir);
  check('language switch sets LTR', dir === 'ltr', dir);
  const enNav = page.getByRole('navigation', { name: 'Bottom navigation' });
  await enNav.getByRole('button', { name: 'Parents' }).click();
  const enGate = page.getByRole('dialog', { name: 'Parent Gate' });
  await enGate.waitFor({ timeout: 15000 });
  const enQuestion = await readMathQuestion(enGate);
  const enGateText = (await enGate.textContent()) ?? '';
  check('EN gate asks in English with Western digits', /Solve this to confirm/.test(enGateText) && /[0-9]/.test(enQuestion.raw) && !/[٠-٩]/.test(enQuestion.raw), `${enGateText} :: ${enQuestion.raw}`);
  await solveMathChallenge(page, enGate);
  await page.getByRole('heading', { name: /Parent Dashboard/ }).waitFor({ timeout: 15000 });
  check('EN gate unlocks English dashboard', await page.getByRole('heading', { name: /Parent Dashboard/ }).isVisible());

  results.consoleErrors = consoleErrors.length === 0 ? 'PASS' : consoleErrors.join(' | ');
} finally {
  await browser.close();
  srv.kill('SIGKILL');
  fs.rmSync(corruptPath, { force: true });
}

console.log(JSON.stringify(results, null, 2));
if (consoleErrors.length > 0) failures.push('consoleErrors');
if (failures.length > 0) {
  console.error(`\nFAILED: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll parent gate checks passed.');
