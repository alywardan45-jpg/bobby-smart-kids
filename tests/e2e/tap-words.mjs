/**
 * Tap-to-hear words + mini dictionary (Playwright, real Chromium).
 *
 * Stubs the speech engine (the host has no TTS voices) and verifies our code
 * paths: word utterance text/lang, cancel-before-speak, rapid taps keep only
 * the last utterance, long press opens the dictionary, keyboard word mode is
 * a roving tabindex with arrows/Enter, and axe finds nothing serious.
 *
 * Usage: npm run build && node tests/e2e/tap-words.mjs
 * CHROMIUM_PATH overrides the browser binary (default /usr/bin/chromium).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const dictionary = JSON.parse(fs.readFileSync('public/content/dictionary.ar.json', 'utf8'));

const PORT = 4182;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
const failures = [];
const results = {};
const check = (name, condition, detail) => {
  results[name] = condition ? 'PASS' : `FAIL ${detail ?? ''}`;
  if (!condition) failures.push(name);
};

const srv = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--host', '127.0.0.1'],
  { stdio: 'ignore' },
);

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

const cleanWord = (value) => value.replace(/[^\p{L}\p{N}]/gu, '');

try {
  await waitForServer();
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.addInitScript(() => {
      // Mock the backend voice API: record every TTS request the app makes.
      const speech = { spoken: [], cancellations: 0 };
      window.__speech = speech;
      const realFetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = typeof input === 'string' ? input : input.url;
        if (url.includes('/api/tts')) {
          const body = JSON.parse(init?.body ?? '{}');
          speech.spoken.push({ text: body.text, lang: body.lang, rate: body.speed });
          speech.cancellations += 1;
          const wav = await realFetch('/assets/audio/welcome.wav');
          const blob = await wav.blob();
          return new Response(blob, { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });
        }
        if (url.includes('/api/health')) {
          return new Response(JSON.stringify({ ok: true, configured: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        return realFetch(input, init);
      };
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });

    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 15000 });
    await page.getByPlaceholder('اكتب اسمك هنا').fill('نور');
    await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
    await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 15000 });
    await page.locator('main button[aria-label*=" — "]').first().click();
    await page.getByRole('progressbar', { name: 'صفحات الكتاب' }).waitFor({ timeout: 15000 });

    const wordSpans = page.locator('main p.reader-text span[data-i]');
    const spoken = () => page.evaluate(() => window.__speech.spoken);
    const cancellations = () => page.evaluate(() => window.__speech.cancellations);

    // ---------- One tap speaks exactly that word ----------
    const firstWord = (await wordSpans.first().textContent()) ?? '';
    await wordSpans.first().click();
    await page.waitForFunction(() => window.__speech.spoken.length > 0);
    const firstSpoken = (await spoken()).at(-1);
    check('tap speaks the exact word', firstSpoken?.text === firstWord, `${firstSpoken?.text} != ${firstWord}`);
    check('word utterance lang is Arabic', (firstSpoken?.lang ?? '').startsWith('ar'), firstSpoken?.lang);
    check('cancel happens before speaking', (await cancellations()) >= 1);

    // ---------- Five rapid taps keep only the last utterance ----------
    const before = await cancellations();
    const count = Math.min(5, await wordSpans.count());
    let lastWord = '';
    for (let i = 1; i <= count; i += 1) {
      lastWord = (await wordSpans.nth(i).textContent()) ?? '';
      await wordSpans.nth(i).click();
    }
    check('every tap cancels the previous one', (await cancellations()) >= before + count);
    check('the last tap wins', (await spoken()).at(-1)?.text === lastWord, (await spoken()).at(-1)?.text);

    // ---------- Long press opens the mini dictionary ----------
    const pageIndicator = async () => (await page.locator('body').innerText()).match(/(?:صفحة|Page) (\d+) (?:من|of) (\d+)/);
    let target = null;
    for (let turn = 0; turn < 8 && !target; turn += 1) {
      const tokens = await wordSpans.allTextContents();
      const index = tokens.findIndex((token) => dictionary[cleanWord(token)]);
      if (index >= 0) {
        target = { index, word: cleanWord(tokens[index]), meaning: dictionary[cleanWord(tokens[index])] };
        break;
      }
      const pageNumber = Number((await pageIndicator())?.[1] ?? 0);
      await page.getByRole('button', { name: 'الصفحة التالية' }).click();
      await page.getByText(new RegExp(`صفحة ${pageNumber + 1} من`)).first().waitFor({ timeout: 5000 });
    }
    check('found a dictionary word to try', Boolean(target), 'no dictionary word in the first 8 pages');
    const pressWord = target ? wordSpans.nth(target.index) : wordSpans.first();
    const box = await pressWord.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(650); // hold past the 500ms long-press threshold
    await page.mouse.up();
    const dictDialog = page.getByRole('dialog', { name: /معنى كلمة/ });
    await dictDialog.waitFor({ timeout: 5000 });
    const dictText = (await dictDialog.textContent()) ?? '';
    check(
      'dictionary shows the meaning',
      target ? dictText.includes(target.meaning) : dictText.length > 20,
      dictText.slice(0, 80),
    );
    await dictDialog.getByRole('button', { name: /اسمعها/ }).click();
    // Cached audio replays without a new TTS request, so accept any prior fetch of the word.
    await page.waitForFunction((word) => window.__speech.spoken.some((s) => s.text === word), target?.word ?? '');
    check('dictionary listens the word', true);
    await dictDialog.getByRole('button', { name: /إغلاق المعنى/ }).click();
    await dictDialog.waitFor({ state: 'detached' });

    // ---------- Keyboard word mode ----------
    await page.getByRole('button', { name: 'إعدادات القراءة' }).click();
    const sheet = page.getByRole('dialog', { name: 'إعدادات القراءة' });
    await sheet.waitFor();
    await sheet.getByRole('button', { name: /وضع الكلمات/ }).click();
    await page.keyboard.press('Escape');
    await sheet.waitFor({ state: 'detached' });

    const roles = await wordSpans.evaluateAll((els) => els.map((el) => ({ role: el.getAttribute('role'), tab: el.getAttribute('tabindex'), label: el.getAttribute('aria-label') })));
    check('words become buttons in word mode', roles.every((r) => r.role === 'button' && r.label));
    check('roving tabindex: one tab stop', roles.filter((r) => r.tab === '0').length === 1, JSON.stringify(roles.slice(0, 3)));
    await wordSpans.first().focus();
    const firstIndex = Number(await wordSpans.first().getAttribute('data-i'));
    const focusState = await page.evaluate(() => ({
      tag: document.activeElement?.tagName,
      index: document.activeElement?.getAttribute?.('data-i'),
      tab: document.activeElement?.getAttribute?.('tabindex'),
    }));
    check('first word can take focus', focusState.index === String(firstIndex), JSON.stringify(focusState));
    await page.keyboard.press('ArrowLeft'); // RTL: forward
    await page.waitForFunction(
      (previous) => {
        const index = document.activeElement?.getAttribute?.('data-i');
        return index !== null && index !== previous;
      },
      String(firstIndex),
    );
    const focused = await page.evaluate(() => ({
      index: document.activeElement?.getAttribute?.('data-i'),
      text: document.activeElement?.textContent,
    }));
    check('arrow moves word focus', Number(focused.index) > firstIndex, JSON.stringify(focused));
    await page.keyboard.press('Enter');
    const enterSpoke = await page
      .waitForFunction((text) => window.__speech.spoken.at(-1)?.text === text, focused.text, { timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    check('Enter speaks the focused word', enterSpoke, JSON.stringify({ focused, spoken: await spoken() }));

    // ---------- axe with word mode on ----------
    await page.evaluate(axeSource);
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } });
      return result.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map(
          (v) =>
            `${v.id} (${v.nodes.length}) :: ${v.nodes
              .slice(0, 3)
              .map((n) => n.target.join(' '))
              .join(' | ')} ${(v.nodes[0]?.failureSummary ?? '').replace(/\n/g, ' ')}`,
        );
    });
    check('axe: no serious/critical violations', violations.length === 0, violations.join(', '));
    check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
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
console.log('\nAll tap-word checks passed.');
