#!/usr/bin/env node
/**
 * Capture the visual QA matrix for Bobby Smart Kids.
 *
 * Matrix: 5 viewports × 2 languages × {library, favorites, achievements,
 * stories, story-lesson, reader, completion, library-night, reader-night,
 * story-night} = 100 screenshots.
 * Files are written to docs/screenshots as
 *   <viewport>-<lang>-<screen>[-night].png
 *
 * Every captured state is also audited in-page:
 *  - zero horizontal overflow (documentElement + body)
 *  - the expected navigation is visible at the active breakpoint
 *  - header and bottom nav never overlap each other
 *  - scrolling to the end never leaves the screen content under the bottom nav
 *  - the fixed reader transport stays inside the viewport
 *  - zero console / page errors
 *
 * Usage: npm run build && node scripts/screenshots.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { readMathQuestion, solveMathChallenge } from '../tests/e2e/helpers.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const OUT_DIR = path.resolve('docs/screenshots');
const VIEWPORTS = [
  { name: '360x640', width: 360, height: 640 },
  { name: '390x844', width: 390, height: 844 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1920x1080', width: 1920, height: 1080 },
];
const LANGS = ['ar', 'en'];
const NAV = {
  library: { ar: ['المكتبة'], en: ['Library'] },
  favorites: { ar: ['مفضلتي'], en: ['Favorites'] },
  achievements: { ar: ['إنجازاتي'], en: ['Achievements'] },
  parent: { ar: ['الأهل', 'لوحة الأهل'], en: ['Parents'] },
};

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForHttp(url, timeoutMs = 20000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(
    `Timed out waiting for ${url}: ${lastError instanceof Error ? lastError.message : lastError}`,
  );
}

const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

async function clickNav(page, lang, key) {
  const labels = NAV[key][lang];
  for (const label of labels) {
    const btn = page
      .getByRole('navigation')
      .getByRole('button', { name: label, exact: true })
      .first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.click();
      return;
    }
  }
  throw new Error(`Visible nav button not found: ${key}/${lang} (${labels.join(' | ')})`);
}

async function onboarding(page, lang) {
  const ar = lang === 'ar';
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page
    .getByRole('heading', { name: /أهلاً! أنا بوبي|Hi! I'm Bobby/ })
    .waitFor({ timeout: 30000 });

  if (!ar) {
    await page
      .getByRole('group', { name: 'اختيار اللغة' })
      .getByRole('button', { name: 'English' })
      .click();
    await page.getByRole('heading', { name: /Hi! I'm Bobby/ }).waitFor({ timeout: 10000 });
  }

  await page
    .getByPlaceholder(ar ? 'اكتب اسمك هنا' : 'Type your name')
    .fill(ar ? 'نور' : 'Noor');
  await page.getByRole('button', { name: ar ? 'يلا نبدأ! 🚀' : "Let's go! 🚀" }).click();
  await page.locator('nav:visible').first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(400);
}

async function closeOverlayToLibrary(page, lang) {
  const ar = lang === 'ar';
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: ar ? 'رجوع للمكتبة' : 'Back to Library' }).click();
  await page.getByRole('progressbar', { name: ar ? 'صفحات الكتاب' : 'Book pages' }).waitFor({ state: 'detached', timeout: 10000 });
  await page.locator('main button[aria-label*=" — "]').first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(350);
}

async function openFirstBook(page, lang) {
  const ar = lang === 'ar';
  const cover = page.locator('main button[aria-label*=" — "]').first();
  await cover.waitFor({ timeout: 15000 });
  await cover.click();
  await page.getByRole('progressbar', { name: ar ? 'صفحات الكتاب' : 'Book pages' }).waitFor({ timeout: 15000 });
  await page.waitForTimeout(650);
}

async function finishCurrentBook(page, lang) {
  const ar = lang === 'ar';
  for (let i = 0; i < 24; i += 1) {
    const next = page.getByRole('button', { name: ar ? 'الصفحة التالية' : 'Next page' });
    if ((await next.count()) === 0 || (await next.isDisabled().catch(() => true))) break;
    await next.click();
    await page.waitForTimeout(120);
  }
  const finish = page.getByRole('button', { name: ar ? /أنهيت الكتاب/ : /Finish Book/ });
  await finish.waitFor({ timeout: 10000 });
  await finish.click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ timeout: 10000 });
  await page.waitForTimeout(750);
}

async function openFirstStory(page, lang) {
  const ar = lang === 'ar';
  const shelf = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: ar ? /القصص المصورة/ : /Illustrated Stories/ }) });
  await shelf.getByRole('button').first().click();
  await page.getByRole('button', { name: ar ? 'التالي →' : 'Next →' }).waitFor({ timeout: 15000 });
  await page.waitForTimeout(400);
}

async function goToStoryLesson(page, lang) {
  const next = page.getByRole('button', { name: lang === 'ar' ? 'التالي →' : 'Next →' });
  for (let i = 0; i < 15; i += 1) {
    if (await next.isDisabled()) break;
    const before = Number(
      ((await page.locator('body').innerText()).match(/(?:صفحة|Page) (\d+) (?:من|of)/) ?? [])[1] ?? 0,
    );
    await next.click();
    await page.waitForFunction(
      (previous) => {
        const match = document.body.innerText.match(/(?:صفحة|Page) (\d+) (?:من|of)/);
        return match && Number(match[1]) > previous;
      },
      before,
    );
  }
  await page.waitForTimeout(300);
}

async function enableNightMode(page, lang) {
  const ar = lang === 'ar';
  await clickNav(page, lang, 'parent');
  const gate = page.getByRole('dialog', { name: ar ? 'بوابة الأهل' : 'Parent Gate' });
  await gate.waitFor({ timeout: 15000 });
  await readMathQuestion(gate);
  await solveMathChallenge(page, gate);
  await page.getByRole('heading', { name: ar ? /لوحة تحكم ولي الأمر/ : /Parent Dashboard/ }).waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: ar ? /ليلي/ : /Night/ }).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'night', null, { timeout: 5000 });
  await page.waitForTimeout(300);
  await clickNav(page, lang, 'library');
  await page.locator('main button[aria-label*=" — "]').first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(450);
}

/**
 * In-page layout audit. Returns a list of problem strings (empty = clean).
 * Scrolls to the end and back to top with instant behavior.
 */
async function auditPage(page, screen) {
  return page.evaluate(async (screenName) => {
    const problems = [];
    const vw = document.documentElement.clientWidth;
    const doc = document.documentElement;
    const body = document.body;
    const overflow = Math.max(doc.scrollWidth, body.scrollWidth) - vw;
    if (overflow > 1) problems.push(`horizontalOverflow=${overflow}px`);

    const isVisible = (el) => {
      if (!el) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const readerScreen = screenName === 'reader' || screenName === 'reader-night' || screenName === 'completion';
    const navs = [...document.querySelectorAll('nav')];
    const bottom = navs.find((n) => /التنقل السفلي|Bottom navigation/.test(n.getAttribute('aria-label') ?? ''));
    const topNav = navs.find((n) => /التنقل الرئيسي|Main navigation/.test(n.getAttribute('aria-label') ?? ''));
    const bottomVisible = isVisible(bottom);
    const topNavVisible = isVisible(topNav);

    const expectBottom = vw < 1024 && !readerScreen;
    const expectDesktopNav = vw >= 1024 && !readerScreen;
    if (expectBottom !== bottomVisible) {
      problems.push(`bottomNavVisible=${bottomVisible} expected=${expectBottom}`);
    }
    if (expectDesktopNav !== topNavVisible) {
      problems.push(`desktopNavVisible=${topNavVisible} expected=${expectDesktopNav}`);
    }

    const topBar = document.querySelector('header.bobby-glass');
    const topRect = isVisible(topBar) ? topBar.getBoundingClientRect() : null;
    const bottomRect = bottomVisible ? bottom.getBoundingClientRect() : null;
    if (topRect && bottomRect && topRect.bottom > bottomRect.top + 1) {
      problems.push(`topBarOverlapsBottomNav=${Math.round(topRect.bottom - bottomRect.top)}px`);
    }
    if (topRect && (topRect.left < -1 || topRect.right > vw + 1)) {
      problems.push('topBarOutOfViewport');
    }
    if (bottomRect && (bottomRect.left < -1 || bottomRect.right > vw + 1)) {
      problems.push('bottomNavOutOfViewport');
    }

    if (readerScreen) {
      const footer = document.querySelector('footer.bobby-glass');
      if (!isVisible(footer)) {
        problems.push('readerFooterMissing');
      } else {
        const fr = footer.getBoundingClientRect();
        if (fr.left < -1 || fr.right > vw + 1) problems.push('readerFooterOutOfViewport');
        if (fr.bottom > window.innerHeight + 1) problems.push(`readerFooterBelowViewport=${Math.round(fr.bottom - window.innerHeight)}px`);
        if (fr.top < 0) problems.push(`readerFooterAboveViewport=${Math.round(-fr.top)}px`);
      }
    } else if (bottomRect) {
      window.scrollTo({ top: doc.scrollHeight, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const main = document.querySelector('main');
      const content = main?.lastElementChild;
      if (content) {
        const cr = content.getBoundingClientRect();
        const navTop = bottom.getBoundingClientRect().top;
        if (cr.bottom > navTop + 1) {
          problems.push(`contentUnderBottomNav=${Math.round(cr.bottom - navTop)}px`);
        }
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    return problems;
  }, screen);
}

let BASE = '';

async function main() {
  const previewPort = await getFreePort();
  BASE = `http://127.0.0.1:${previewPort}`;

  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const file of fs.readdirSync(OUT_DIR)) {
    if (file.endsWith('.png')) fs.rmSync(path.join(OUT_DIR, file));
  }

  const srv = spawn(
    process.execPath,
    [path.join(process.cwd(), 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(previewPort), '--strictPort', '--host', '127.0.0.1'],
    { stdio: 'ignore' },
  );

  let browser;
  const auditSummary = {};
  try {
    await waitForHttp(`${BASE}/`);
    browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });

    for (const viewport of VIEWPORTS) {
      for (const lang of LANGS) {
        const ar = lang === 'ar';
        const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
        const page = await context.newPage();
        const consoleErrors = [];
        page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(`console: ${msg.text()}`);
        });

        const capture = async (screen) => {
          const file = `${viewport.name}-${lang}-${screen}.png`;
          await page.screenshot({ path: path.join(OUT_DIR, file) });
          const problems = await auditPage(page, screen);
          const key = `${viewport.name}/${lang}/${screen}`;
          auditSummary[key] = problems.length === 0 ? 'PASS' : problems.join('; ');
          for (const problem of problems) failures.push(`${key}: ${problem}`);
        };

        await onboarding(page, lang);

        // 1. Library
        await page.locator('main button[aria-label*=" — "]').first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(300);
        await capture('library');

        // 2. Favorites
        await clickNav(page, lang, 'favorites');
        await page.getByRole('heading', { name: ar ? /مفضلتي/ : /My Favorites/ }).waitFor({ timeout: 15000 });
        await page.waitForTimeout(350);
        await capture('favorites');

        // 3. Achievements
        await clickNav(page, lang, 'achievements');
        await page.getByRole('heading', { name: ar ? /إنجازاتي/ : /My Achievements/ }).waitFor({ timeout: 15000 });
        await page.waitForTimeout(350);
        await capture('achievements');

        // 4. Stories shelf -> story reader -> lesson page
        await clickNav(page, lang, 'library');
        await openFirstStory(page, lang);
        await capture('stories');
        await goToStoryLesson(page, lang);
        await capture('story-lesson');

        // 5. Library -> Reader
        await clickNav(page, lang, 'library');
        await page.locator('main button[aria-label*=" — "]').first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(300);
        await openFirstBook(page, lang);
        await capture('reader');

        // 6. Completion overlay (last page -> finish)
        await finishCurrentBook(page, lang);
        await capture('completion');
        await closeOverlayToLibrary(page, lang);

        // 7. Night mode: unlock parent dashboard -> night -> library
        await enableNightMode(page, lang);
        await capture('library-night');

        // 8. Night mode story
        await openFirstStory(page, lang);
        await capture('story-night');
        await clickNav(page, lang, 'library');

        // 9. Night mode reader
        await openFirstBook(page, lang);
        await capture('reader-night');

        if (consoleErrors.length > 0) {
          failures.push(`${viewport.name}/${lang}: console errors -> ${consoleErrors.join(' | ')}`);
        }
        await context.close();
        console.log(`done ${viewport.name} ${lang}`);
      }
    }
  } finally {
    if (browser) await browser.close();
    srv.kill('SIGKILL');
  }

  const files = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.png'));
  const passed = Object.values(auditSummary).filter((v) => v === 'PASS').length;
  console.log(`\nScreenshots: ${files.length} files in docs/screenshots`);
  console.log(`Layout audits: ${passed}/${Object.keys(auditSummary).length} PASS`);
  if (failures.length > 0) {
    console.error('\nFAILURES:');
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exitCode = 1;
  } else {
    console.log('\nAll screenshot and layout checks passed.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
