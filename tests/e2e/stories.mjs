/**
 * Stories reader check (Playwright, real Chromium).
 *
 * Covers the story shelf -> story reader flow: opening the first illustrated
 * story, walking every page up to the lesson page, stubbed read-aloud (the
 * host has no TTS voices), one-time completion points, the English mode and
 * the saved reading position.
 *
 * Usage: npm run build && node tests/e2e/stories.mjs
 * CHROMIUM_PATH overrides the browser binary (default /usr/bin/chromium).
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { solveMathChallenge } from './helpers.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4189;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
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
      /* server not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('vite preview did not start');
};

try {
  await waitForServer();
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    // Deterministic speech engine: records every utterance.
    await context.addInitScript(() => {
      const speech = { spoken: [], cancellations: 0 };
      window.__speech = speech;
      class FakeUtterance {
        constructor(text) {
          this.text = text;
          this.onboundary = null;
          this.onend = null;
          this.onerror = null;
          this.voice = null;
        }
      }
      const fake = {
        getVoices: () => [
          { name: 'Arabic Test Voice', lang: 'ar-EG', voiceURI: 'ar-test', default: false, localService: true },
          { name: 'English Test Voice', lang: 'en-US', voiceURI: 'en-test', default: true, localService: true },
        ],
        speak(u) {
          speech.spoken.push({ text: u.text, lang: u.lang, rate: u.rate });
          setTimeout(() => u.onend?.(), 10);
        },
        cancel() {
          speech.cancellations += 1;
        },
        onvoiceschanged: null,
      };
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: FakeUtterance, configurable: true });
      Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('requestfailed', (req) => failedRequests.push(`${req.url()} ${req.failure()?.errorText ?? ''}`));

    const readStore = (store) =>
      page.evaluate(
        (storeName) =>
          new Promise((resolve, reject) => {
            const open = indexedDB.open('BobbySmartKidsDB');
            open.onerror = () => reject(open.error);
            open.onsuccess = () => {
              const db = open.result;
              const tx = db.transaction(storeName, 'readonly');
              const all = tx.objectStore(storeName).getAll();
              all.onsuccess = () => resolve(all.result);
              all.onerror = () => reject(all.error);
            };
          }),
        store,
      );
    const points = async () => (await readStore('children'))[0]?.points ?? 0;
    // Condition polling: used instead of blind timeouts while local IndexedDB writes settle.
    const waitUntil = async (predicate, label) => {
      for (let attempt = 0; attempt < 100; attempt += 1) {
        if (await predicate()) return;
        await page.waitForTimeout(100);
      }
      throw new Error(`timed out waiting for ${label}`);
    };

    // ---------- Welcome ----------
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 15000 });
    await page.getByPlaceholder('اكتب اسمك هنا').fill('نور');
    await page.getByRole('button', { name: 'fox', exact: true }).click();
    await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 15000 });

    // ---------- Open the first illustrated story ----------
    const storyShelf = () =>
      page.locator('section').filter({ has: page.getByRole('heading', { name: /القصص المصورة/ }) });
    await storyShelf().getByRole('button').first().click();
    await page.getByRole('button', { name: 'التالي →' }).waitFor({ timeout: 15000 });

    // Page count comes from the stored story data, not from a hard-coded 9.
    const heroTitle = await page.locator('h2').first().innerText();
    const stories = await readStore('stories');
    const opened = stories.find((s) => heroTitle.includes(s.titleAr));
    const dataPages = opened ? opened.chapters.reduce((sum, ch) => sum + ch.pages.length, 0) : 0;
    check('story has page data', dataPages > 0, String(dataPages));

    const pageText = () => page.locator('main p[dir="rtl"], main p[dir="ltr"]').first().innerText();
    const indicator = async () => (await page.locator('body').innerText()).match(/(?:صفحة|Page) (\d+) (?:من|of) (\d+)/);
    const first = await indicator();
    check('first page indicator', first?.[1] === '1' && Number(first?.[2]) === dataPages, JSON.stringify(first));

    // ---------- Progress badge on the story card ----------
    await page.getByRole('button', { name: 'التالي →' }).click();
    await page.getByText(/صفحة 2 من/).first().waitFor({ timeout: 5000 });
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
    const readingCard = page.getByRole('button', { name: new RegExp(`${opened.titleAr}، وصلت لصفحة`) });
    await readingCard.waitFor({ timeout: 15000 });
    check('reading badge with resume page', true);
    check(
      'story progress bar',
      (await page.getByRole('progressbar', { name: 'تقدّم القصة' }).count()) > 0,
    );
    await readingCard.click();
    await page.getByRole('button', { name: 'التالي →' }).waitFor({ timeout: 15000 });
    check('reopened at page 2', (await indicator())?.[1] === '2');
    check(
      'resume toast',
      await page
        .getByText(/كملنا من صفحة [٢2]/)
        .first()
        .waitFor({ timeout: 5000 })
        .then(() => true)
        .catch(() => false),
    );

    // ---------- Walk every page up to the lesson page ----------
    const startPage = Number((await indicator())?.[1]);
    for (let n = startPage + 1; n <= dataPages; n += 1) {
      await page.getByRole('button', { name: 'التالي →' }).click();
      await page.getByText(new RegExp(`صفحة ${n} من`)).first().waitFor({ timeout: 5000 });
    }
    const lastText = await pageText();
    check('lesson is the last page', lastText.includes('الدرس المستفاد'), lastText.slice(0, 60));
    check('next disabled on the last page', await page.getByRole('button', { name: 'التالي →' }).isDisabled());

    // ---------- Read-aloud (stubbed) ----------
    await page.getByRole('button', { name: 'هذه الصفحة' }).click();
    await page.waitForFunction(() => window.__speech?.spoken?.length > 0);
    const spoken = await page.evaluate(() => window.__speech.spoken.at(-1));
    check('speech lang is Arabic', (spoken?.lang ?? '').startsWith('ar'), spoken?.lang);
    check('speech text comes from the page', lastText.includes(spoken?.text ?? '\u0000'), spoken?.text);

    // ---------- Story quiz ----------
    const openQuiz = async () => {
      await page.getByRole('button', { name: 'اختبار القصة' }).click();
      await page.getByRole('button', { name: 'تحقق من الإجابات' }).waitFor({ timeout: 15000 });
    };
    await openQuiz();
    const quizRecords = await readStore('quizzes');
    const storyQuiz = quizRecords.find((q) => q.storyId === opened?.id);
    check('story has a quiz', Boolean(storyQuiz), opened?.id);

    // Leaving in the middle must not store a partial attempt.
    await page
      .locator('main')
      .getByRole('button', { name: storyQuiz.questions[0].optionsAr[0], exact: true })
      .click();
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
    check('leaving mid-quiz saves no attempt', (await readStore('quizAttempts')).length === 0);

    // Reopen (the story resumes on the lesson page) and finish the quiz.
    await storyShelf().getByRole('button').first().click();
    await page.getByRole('button', { name: 'اختبار القصة' }).waitFor({ timeout: 15000 });
    await openQuiz();
    for (const question of storyQuiz.questions.slice(0, 2)) {
      await page
        .locator('main')
        .getByRole('button', { name: question.correctAnswer, exact: true })
        .click();
    }
    const reflection = storyQuiz.questions[2];
    const reflectionPick = reflection.optionsAr[1];
    await page.locator('main').getByRole('button', { name: reflectionPick, exact: true }).click();
    await page.getByRole('button', { name: 'تحقق من الإجابات' }).click();
    await page.getByText(/نتيجتك: 100%/).waitFor({ timeout: 10000 });
    check('quiz scores 100% including reflection', true);
    check(
      'reflection shows the comment of the picked option',
      (await page.getByText(reflection.optionCommentsAr[reflectionPick]).count()) > 0,
      reflection.optionCommentsAr[reflectionPick],
    );
    check('one attempt stored', (await readStore('quizAttempts')).length === 1);

    // The attempt reaches the parent report.
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'الأهل' }).click();
    await solveMathChallenge(page, page.getByRole('dialog', { name: 'بوابة الأهل' }));
    await page.getByRole('heading', { name: /لوحة تحكم ولي الأمر/ }).waitFor({ timeout: 15000 });
    await page.getByText('100%').first().waitFor({ timeout: 10000 });
    check('quiz average shown in the parent dashboard', true);
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
    await storyShelf().getByRole('button').first().click();
    await page.getByRole('button', { name: 'أنهيت القصة' }).waitFor({ timeout: 15000 });

    // ---------- Completion awards points exactly once ----------
    const before = await points();
    await page.getByRole('button', { name: 'أنهيت القصة' }).click();
    await waitUntil(async () => (await points()) > before, 'completion points');
    const afterFirst = await points();
    check('completion awards points once', afterFirst > before, `${before} -> ${afterFirst}`);

    // Re-open after a reload and finish again: the balance must not change.
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 15000 });
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
    await page.getByRole('heading', { name: /القصص المصورة/ }).waitFor({ timeout: 15000 });
    const savedBefore = (await readStore('readingProgress')).find((row) => row.itemType === 'story');
    await storyShelf().getByRole('button').first().click();
    await page.getByRole('button', { name: 'أنهيت القصة' }).waitFor({ timeout: 15000 });
    await page.getByRole('button', { name: 'أنهيت القصة' }).click();
    await waitUntil(async () => {
      const savedNow = (await readStore('readingProgress')).find((row) => row.itemType === 'story');
      return savedNow && savedNow.lastReadAt !== savedBefore?.lastReadAt;
    }, 'second progress save');
    // The award check runs right after the local save (IndexedDB only): let it settle.
    await page.waitForTimeout(400);
    const afterSecond = await points();
    check('re-finishing does not award points again', afterSecond === afterFirst, `${afterFirst} -> ${afterSecond}`);

    // Completed badge on the shelf card, then back into the story.
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
    await page
      .getByRole('button', { name: new RegExp(`${opened.titleAr}، مكتملة`) })
      .waitFor({ timeout: 15000 });
    check('completed badge on the story card', true);
    await storyShelf().getByRole('button').first().click();
    await page.getByRole('button', { name: 'التالي →' }).waitFor({ timeout: 15000 });

    // ---------- English mode ----------
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await page.waitForFunction(() => document.documentElement.dir === 'ltr');
    const enParagraph = page.locator('main p[dir="ltr"]').first();
    await enParagraph.waitFor({ timeout: 10000 });
    const enText = await enParagraph.innerText();
    check('English story text', /[A-Za-z]{3}/.test(enText) && !/[\u0600-\u06FF]/.test(enText), enText.slice(0, 60));
    const enIndicator = await indicator();
    check('English indicator uses Latin digits', Boolean(enIndicator), JSON.stringify(enIndicator));

    // ---------- Saved position ----------
    // Previous/Next can cross chapter boundaries (a jump larger than one page),
    // so drive the indicator to page 4 and wait for it to change each time.
    const goToPage = async (target) => {
      let current = Number((await indicator())?.[1]);
      for (let guard = 0; current !== target && guard < 30; guard += 1) {
        const name = current < target ? 'Next →' : '← Previous';
        await page.getByRole('button', { name }).click();
        await page.waitForFunction((previous) => {
          const match = document.body.innerText.match(/(?:صفحة|Page) (\d+) (?:من|of) (\d+)/);
          return match && Number(match[1]) !== previous;
        }, current);
        current = Number((await indicator())?.[1]);
      }
      return current;
    };
    const atFour = (await goToPage(4)) === 4;
    await page.getByRole('navigation', { name: 'Bottom navigation' }).getByRole('button', { name: 'Library' }).click();
    await page.getByRole('heading', { name: /Illustrated Stories/ }).waitFor({ timeout: 15000 });
    await page.locator('section').filter({ has: page.getByRole('heading', { name: /Illustrated Stories/ }) }).getByRole('button').first().click();
    await page.getByRole('button', { name: 'Next →' }).waitFor({ timeout: 15000 });
    const resumed = await indicator();
    check('reopens at the saved page', atFour && resumed?.[1] === '4', JSON.stringify(resumed));

    check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
    check('no failed requests', failedRequests.length === 0, failedRequests.join(' | '));
    await context.close();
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
console.log('\nAll story checks passed.');
