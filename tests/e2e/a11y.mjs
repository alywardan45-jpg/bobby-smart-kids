/**
 * Accessibility audit (Playwright + axe-core) and 48px touch-target check.
 *
 * Screens: welcome, library, favorites, achievements, reader, styleguide,
 * parent gate - in AR and EN where reachable. Fails on axe serious/critical
 * violations and on interactive targets smaller than 44px (documented floor).
 *
 * Usage: npm run build && node tests/e2e/a11y.mjs
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { solveMathChallenge } from './helpers.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const axePath = require.resolve('axe-core/axe.min.js');
const axeSource = readFileSync(axePath, 'utf8');

const PORT = 4186;
const BASE = `http://127.0.0.1:${PORT}`;
const violations = [];
const touchFailures = [];
const results = {};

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

  const audit = async (label) => {
    // Injected through CDP (not an inline <script>), so the app CSP stays strict.
    if (!(await page.evaluate(() => Boolean(window.axe)))) {
      await page.evaluate(axeSource);
    }
    const found = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
      });
      return result.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
        help: v.help,
        targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
        summary: v.id === 'color-contrast' ? v.nodes[0]?.failureSummary : undefined,
      }));
    });
    const serious = found.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    results[`axe:${label}`] = serious.length === 0 ? 'PASS' : `${serious.length} serious`;
    for (const v of serious) {
      violations.push(
        `${label}: ${v.id} (${v.nodes}) ${v.help}${v.targets ? ` :: ${v.targets.join(' | ')}` : ''}${
          v.summary ? `\n    ${v.summary.replace(/\n/g, ' ')}` : ''
        }`,
      );
    }
  };

  const touchAudit = async (label) => {
    const small = await page.evaluate(() => {
      const selector = 'button, a[href], input, select, textarea, [role="button"], [role="menuitem"]';
      return Array.from(document.querySelectorAll(selector))
        .filter((el) => {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        })
        .map((el) => {
          const r = el.getBoundingClientRect();
          const name =
            el.getAttribute('aria-label') ??
            (el.textContent ?? '').trim().slice(0, 24) ??
            el.tagName;
          return { name, w: Math.round(r.width), h: Math.round(r.height) };
        })
        .filter((t) => t.w < 44 || t.h < 44);
    });
    results[`touch:${label}`] = small.length === 0 ? 'PASS' : `${small.length} under 44px`;
    for (const t of small) touchFailures.push(`${label}: "${t.name}" ${t.w}x${t.h}`);
  };

  const both = async (label) => {
    // Let route/card enter animations settle, otherwise axe measures blended opacity.
    await page.waitForTimeout(800);
    await audit(label);
    await touchAudit(label);
  };

  // Welcome (fresh install)
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 15000 });
  await both('welcome-ar');
  await page.getByPlaceholder('اكتب اسمك هنا').fill('نور');
  await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 15000 });

  // Library AR, then EN
  await both('library-ar');
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await page.waitForTimeout(200);
  await both('library-en');
  await page.getByRole('button', { name: 'AR', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);

  const nav = page.getByRole('navigation', { name: 'التنقل السفلي' });
  await nav.getByRole('button', { name: 'مفضلتي' }).click();
  await both('favorites-ar');
  await nav.getByRole('button', { name: 'إنجازاتي' }).click();
  await both('achievements-ar');

  // Reader
  await nav.getByRole('button', { name: 'المكتبة' }).click();
  await page.locator('main button[aria-label*=" — "]').first().click();
  await page.getByRole('progressbar', { name: 'صفحات الكتاب' }).waitFor({ timeout: 15000 });
  await both('reader-ar');
  await page.getByRole('button', { name: 'إعدادات القراءة' }).click();
  await page.getByRole('dialog', { name: 'إعدادات القراءة' }).waitFor();
  await both('reader-settings-ar');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'رجوع للمكتبة' }).first().click();

  // Parent gate (arithmetic challenge sheet) + unlocked dashboard
  await nav.getByRole('button', { name: 'الأهل' }).click();
  const gateDialog = page.getByRole('dialog', { name: 'بوابة الأهل' });
  await gateDialog.waitFor({ timeout: 15000 });
  await both('parent-gate-ar');
  await solveMathChallenge(page, gateDialog);
  await page.getByRole('heading', { name: /لوحة تحكم ولي الأمر/ }).waitFor({ timeout: 15000 });
  await page.waitForTimeout(600);
  await both('parent-dashboard-ar');

  // Stories: reader, lesson page and quiz (light), then night mode.
  const storyShelf = () =>
    page.locator('section').filter({ has: page.getByRole('heading', { name: /القصص المصورة/ }) });
  const openStory = async (index) => {
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
    await page.getByRole('heading', { name: /القصص المصورة/ }).waitFor({ timeout: 15000 });
    await storyShelf().getByRole('button').nth(index).click();
    await page.getByRole('button', { name: 'التالي →' }).waitFor({ timeout: 15000 });
  };
  const goToLastStoryPage = async () => {
    for (let i = 0; i < 15; i += 1) {
      const next = page.getByRole('button', { name: 'التالي →' });
      if (await next.isDisabled()) return;
      const before = Number((await page.locator('body').innerText()).match(/صفحة (\d+) من/)?.[1] ?? 0);
      await next.click();
      await page.waitForFunction((previous) => {
        const match = document.body.innerText.match(/صفحة (\d+) من/);
        return match && Number(match[1]) > previous;
      }, before);
    }
  };

  await openStory(0);
  await both('stories-ar');
  await goToLastStoryPage();
  await both('story-lesson-ar');
  await page.getByRole('button', { name: 'اختبار القصة' }).click();
  await page.getByRole('button', { name: 'تحقق من الإجابات' }).waitFor({ timeout: 15000 });
  await both('story-quiz-ar');

  // Night mode through the parent dashboard, then a fresh story in the dark theme.
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'الأهل' }).click();
  const nightGate = page.getByRole('dialog', { name: 'بوابة الأهل' });
  await nightGate.waitFor({ timeout: 15000 });
  await solveMathChallenge(page, nightGate);
  await page.getByRole('heading', { name: /لوحة تحكم ولي الأمر/ }).waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: 'ليلي' }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'night');

  await openStory(1);
  await both('stories-night-ar');
  await goToLastStoryPage();
  await both('story-lesson-night-ar');

  // English in the same night theme, then back to light for the styleguide.
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await page.waitForFunction(() => document.documentElement.dir === 'ltr');
  await page.setViewportSize({ width: 390, height: 844 });
  await both('story-lesson-en');
  await page.getByRole('navigation', { name: 'Bottom navigation' }).getByRole('button', { name: 'Library' }).click();
  await page.getByRole('heading', { name: /Illustrated Stories/ }).waitFor({ timeout: 15000 });
  await page.locator('section').filter({ has: page.getByRole('heading', { name: /Illustrated Stories/ }) }).getByRole('button').nth(2).click();
  await page.getByRole('button', { name: 'Next →' }).waitFor({ timeout: 15000 });
  await both('stories-en');
  await page.getByRole('navigation', { name: 'Bottom navigation' }).getByRole('button', { name: 'Parents' }).click();
  const enGate = page.getByRole('dialog', { name: 'Parent Gate' });
  await enGate.waitFor({ timeout: 15000 });
  await solveMathChallenge(page, enGate);
  await page.getByRole('heading', { name: /Parent Dashboard/ }).waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: 'Light' }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole('button', { name: 'AR', exact: true }).click();
  await page.waitForFunction(() => document.documentElement.dir === 'rtl');
  await page.setViewportSize({ width: 390, height: 844 });

  // Styleguide
  await page.goto(`${BASE}/#styleguide`, { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /دليل التصميم/ }).waitFor({ timeout: 15000 });
  await both('styleguide-ar');

  results.consoleErrors = consoleErrors.length === 0 ? 'PASS' : consoleErrors.join(' | ');
} finally {
  await browser.close();
  srv.kill('SIGKILL');
}

console.log(JSON.stringify(results, null, 2));
if (violations.length > 0) console.error(`\nAXE VIOLATIONS:\n${violations.join('\n')}`);
if (touchFailures.length > 0) console.error(`\nTOUCH TARGETS UNDER 44px:\n${touchFailures.join('\n')}`);
if (violations.length > 0 || touchFailures.length > 0) process.exit(1);
console.log('\nAll accessibility checks passed.');
