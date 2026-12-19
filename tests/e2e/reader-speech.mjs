/**
 * Read-aloud behavior check (Playwright, real Chromium).
 *
 * The host has no TTS voices inside headless Chromium, so the engine is stubbed
 * to verify OUR code paths deterministically: ar-SA / en-US utterances, word
 * boundary highlighting, sentence fallback, rate, voice selection and autoRead.
 * A second, unstubbed page reports which real voices the machine exposes.
 *
 * Usage: npm run build && node tests/e2e/reader-speech.mjs
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const PORT = 4180;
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
  // ---------- Real voices on this machine (no stub) ----------
  const realPage = await browser.newPage();
  await realPage.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  results.realVoices = await realPage.evaluate(() => {
    if (!('speechSynthesis' in window)) return 'speechSynthesis missing';
    const voices = window.speechSynthesis.getVoices();
    return voices.length === 0 ? [] : voices.map((v) => `${v.name} (${v.lang})`);
  });
  await realPage.close();

  // ---------- Stubbed speech engine ----------
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.addInitScript(() => {
    const speech = {
      voices: [
        { name: 'Arabic Test Voice', lang: 'ar-EG', voiceURI: 'ar-test', default: false, localService: true },
        { name: 'English Test Voice', lang: 'en-US', voiceURI: 'en-test', default: true, localService: true },
      ],
      spoken: [],
      cancellations: 0,
      noBoundary: false,
    };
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
      getVoices: () => speech.voices,
      speak(u) {
        speech.spoken.push({
          text: u.text,
          lang: u.lang,
          rate: u.rate,
          voice: u.voice?.voiceURI ?? null,
        });
        if (!speech.noBoundary) {
          setTimeout(() => u.onboundary?.({ name: 'word', charIndex: 0 }), 30);
        }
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
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).getByRole('button', { name: 'المكتبة' }).click();
  await page.locator('main button[aria-label*=" — "]').first().click();
  await page.getByRole('progressbar', { name: 'صفحات الكتاب' }).waitFor({ timeout: 15000 });

  const spoken = () => page.evaluate(() => window.__speech.spoken);
  const paragraph = page.locator('main p.reader-text');

  // 1) Arabic utterance + word highlight
  await page.getByRole('button', { name: 'اقرأ لي' }).click();
  await page.waitForTimeout(120);
  const first = (await spoken())[0];
  check('AR utterance lang', first?.lang === 'ar-SA', first?.lang);
  check('AR utterance text matches page', first?.text === (await paragraph.textContent()), 'text mismatch');
  const wordSpans = await paragraph.locator('span[data-i]').evaluateAll((els) =>
    els.map((el) => ({ text: el.textContent ?? '', cls: el.className })),
  );
  check(
    'word spans never split a word',
    wordSpans.every((s) => s.text.trim().length > 0 && !/\s/.test(s.text)),
    JSON.stringify(wordSpans.filter((s) => /\s/.test(s.text))),
  );
  check(
    'first word highlighted on boundary',
    (wordSpans[0]?.cls ?? '').split(' ').includes('is-reading'),
    JSON.stringify(wordSpans[0]),
  );
  const letterSpacing = await paragraph.evaluate((el) => getComputedStyle(el).letterSpacing);
  check('no letter-spacing on Arabic text', letterSpacing === 'normal' || letterSpacing === '0px', letterSpacing);

  // 2) Settings sheet: voice fallback, voice pick, rate, autoRead
  await page.getByRole('button', { name: 'إعدادات القراءة' }).click();
  const sheet = page.getByRole('dialog', { name: 'إعدادات القراءة' });
  await sheet.waitFor();

  // Remove the Arabic voice -> clear fallback must appear
  await page.evaluate(() => {
    window.__speech.voices = window.__speech.voices.filter((v) => !v.lang.startsWith('ar'));
    window.speechSynthesis.onvoiceschanged?.();
  });
  const fallback = sheet.getByText('مفيش صوت عربي على الجهاز ده — القراءة هتستخدم الصوت الافتراضي.');
  const fallbackShown = await fallback
    .waitFor({ timeout: 3000 })
    .then(() => true)
    .catch(() => false);
  check('AR voice fallback message', fallbackShown);

  // Restore voices and pick the Arabic one
  await page.evaluate(() => {
    window.__speech.voices = [
      { name: 'Arabic Test Voice', lang: 'ar-EG', voiceURI: 'ar-test', default: false, localService: true },
      { name: 'English Test Voice', lang: 'en-US', voiceURI: 'en-test', default: true, localService: true },
    ];
    window.speechSynthesis.onvoiceschanged?.();
  });
  await sheet.getByRole('combobox').selectOption('ar-test');
  await sheet.getByRole('button', { name: 'سريع' }).click();
  await sheet.getByRole('button', { name: 'اقرأ الصفحة الجديدة تلقائياً' }).click();
  const persistedAutoRead = await page.evaluate(() => localStorage.getItem('bobby.autoRead'));
  check('autoRead persisted', persistedAutoRead === '1', persistedAutoRead);
  const prefsAr = await page.evaluate(() => JSON.parse(localStorage.getItem('bobby.speechPrefs') || '{}'));
  check(
    'voice + rate persisted per language',
    prefsAr.ar?.voiceURI === 'ar-test' && prefsAr.ar?.rate === 1.3,
    JSON.stringify(prefsAr),
  );
  await page.keyboard.press('Escape');
  await sheet.waitFor({ state: 'detached' });

  // 3) autoRead on page turn: waits for the turn animation, then speaks
  const before = (await spoken()).length;
  await page.getByRole('button', { name: 'الصفحة التالية' }).click();
  await page.waitForTimeout(600);
  const afterAuto = await spoken();
  check('autoRead speaks on page turn', afterAuto.length === before + 1, `${before} -> ${afterAuto.length}`);
  check('autoRead uses selected voice', afterAuto.at(-1)?.voice === 'ar-test', afterAuto.at(-1)?.voice);
  check('autoRead uses selected rate', afterAuto.at(-1)?.rate === 1.3, afterAuto.at(-1)?.rate);

  // 3b) A second turn before the delay must cancel the pending read
  const beforeDouble = (await spoken()).length;
  await page.getByRole('button', { name: 'الصفحة التالية' }).click();
  await page.waitForTimeout(60);
  await page.getByRole('button', { name: 'الصفحة التالية' }).click();
  await page.waitForTimeout(700);
  check(
    'rapid turn cancels the pending autoRead',
    (await spoken()).length === beforeDouble + 1,
    `${beforeDouble} -> ${(await spoken()).length}`,
  );

  // 4) Boundary fallback: no boundary events -> whole-text highlight
  await page.evaluate(() => {
    window.__speech.noBoundary = true;
  });
  await page.getByRole('button', { name: 'إيقاف القراءة' }).click(); // stop current
  await page.getByRole('button', { name: 'اقرأ لي' }).click();
  await page.waitForTimeout(1100);
  check(
    'sentence fallback without boundary events',
    (await paragraph.getAttribute('class')).includes('is-reading-sentence'),
    await paragraph.getAttribute('class'),
  );
  await page.evaluate(() => {
    window.__speech.noBoundary = false;
  });
  await page.getByRole('button', { name: 'إيقاف القراءة' }).click();

  // 5) Last page: autoRead must not start
  let safety = 0;
  while ((await page.getByRole('button', { name: /أنهيت الكتاب/ }).count()) === 0 && safety < 12) {
    await page.getByRole('button', { name: 'الصفحة التالية' }).click();
    await page.waitForTimeout(100);
    safety += 1;
  }
  const atEnd = (await spoken()).length;
  await page.waitForTimeout(700);
  check('no autoRead on the last page', (await spoken()).length === atEnd, `${atEnd} -> ${(await spoken()).length}`);

  // 6) English utterance
  await page.getByRole('button', { name: 'رجوع للمكتبة' }).first().click();
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole('button', { name: 'EN' }).click();
  // Second cover: the first book already has saved progress at its last page.
  await page.locator('main button[aria-label*=" — "]').nth(1).click();
  await page.getByRole('progressbar', { name: 'Book pages' }).waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: 'Read aloud' }).click();
  await page.waitForTimeout(120);
  check('EN utterance lang', (await spoken()).at(-1)?.lang === 'en-US', (await spoken()).at(-1)?.lang);
  await page.getByRole('button', { name: 'Reading settings' }).click();
  await page.getByRole('dialog', { name: 'Reading Settings' }).getByRole('combobox').selectOption('en-test');
  const prefsEn = await page.evaluate(() => JSON.parse(localStorage.getItem('bobby.speechPrefs') || '{}'));
  check(
    'language prefs do not overwrite each other',
    prefsEn.en?.voiceURI === 'en-test' && prefsEn.ar?.voiceURI === 'ar-test',
    JSON.stringify(prefsEn),
  );
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Pause reading' }).click();
  await page.getByRole('button', { name: 'Read aloud' }).click();
  await page.waitForTimeout(120);
  check('EN uses selected voice', (await spoken()).at(-1)?.voice === 'en-test', (await spoken()).at(-1)?.voice);

  check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));

  await context.close();
} finally {
  await browser.close();
  srv.kill('SIGKILL');
}

console.log(JSON.stringify(results, null, 2));
if (failures.length > 0) {
  console.error(`\nFAILED: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('\nAll read-aloud checks passed.');
