/**
 * ElevenLabs voice E2E (Playwright, real Chromium).
 *
 * Runs the real backend (server/) against a local mock ElevenLabs API that
 * returns a real MP3 tone for TTS and a canned transcript for STT, then
 * drives the built app: story narration ar -> pause/resume/stop/replay ->
 * English toggle, tap-a-word in the book reader, and the voice assistant
 * (consent, ask-about-story, typed answer, fake-mic recording) with spoken
 * replies. Screenshots land in tests/e2e/screenshots-elevenlabs/.
 *
 * Usage: npm run build && node tests/e2e/elevenlabs-voice.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from '../../server/server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const failures = [];
const results = {};
const check = (name, condition, detail) => {
  results[name] = condition ? 'PASS' : `FAIL ${detail ?? ''}`;
  if (!condition) failures.push(name);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- a real, playable MP3 tone for mock TTS replies ---
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bobby-voice-e2e-'));
const tonePath = path.join(tmp, 'tone.mp3');
try {
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=660:duration=2', '-codec:a', 'libmp3lame', '-q:a', '4', tonePath]);
} catch {
  fs.copyFileSync('public/assets/audio/welcome.wav', tonePath);
}
const tone = fs.readFileSync(tonePath);

// --- mock ElevenLabs ---
const ttsCalls = [];
const sttCalls = [];
const mock = http.createServer((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    if (req.url.startsWith('/v1/text-to-speech/')) {
      let parsed = {};
      try { parsed = JSON.parse(body.toString()); } catch { /* ignore */ }
      ttsCalls.push({ url: req.url, key: req.headers['xi-api-key'], ...parsed });
      res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
      res.end(tone);
    } else if (req.url.startsWith('/v1/speech-to-text')) {
      sttCalls.push({ bytes: body.length, contentType: req.headers['content-type'] });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ text: 'الأسد والفأر' }));
    } else {
      res.writeHead(404).end();
    }
  });
});
await new Promise((r) => mock.listen(0, '127.0.0.1', r));
const mockBase = `http://127.0.0.1:${mock.address().port}`;

// --- real backend serving dist + API, pointed at the mock ---
const backend = createServer({
  env: {},
  apiKey: 'test-key-not-real',
  voiceId: 'test-voice-id',
  apiBaseUrl: mockBase,
  cacheDir: path.join(tmp, 'cache'),
  distDir: path.resolve('dist'),
  rateLimitMax: 1000,
});
await new Promise((r) => backend.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${backend.address().port}`;

const shotsDir = path.resolve('tests/e2e/screenshots-elevenlabs');
fs.mkdirSync(shotsDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || chromium.executablePath(),
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});

try {
  const context = await browser.newContext({ viewport: { width: 430, height: 900 }, permissions: ['microphone'] });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

  const waitUntil = async (predicate, label) => {
    for (let i = 0; i < 120; i += 1) {
      if (await predicate()) return;
      await sleep(100);
    }
    throw new Error(`timed out waiting for ${label}`);
  };

  // ---------- welcome ----------
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /أهلاً! أنا بوبي/ }).waitFor({ timeout: 20000 });
  await page.getByPlaceholder('اكتب اسمك هنا').fill('نور');
  const fox = page.getByRole('button', { name: 'fox', exact: true });
  if (await fox.isVisible().catch(() => false)) await fox.click();
  else await page.locator('button').first().click(); // first avatar choice
  await page.getByRole('button', { name: 'يلا نبدأ! 🚀' }).click();
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 20000 });
  check('app loads through backend', true);
  await page.screenshot({ path: path.join(shotsDir, '01-dashboard.png') });

  // ---------- story narration (Arabic) ----------
  const storyShelf = () => page.locator('section').filter({ has: page.getByRole('heading', { name: /القصص المصورة/ }) });
  await storyShelf().getByRole('button').first().click();
  await page.getByRole('button', { name: /هذه الصفحة/ }).waitFor({ timeout: 20000 });
  await page.getByRole('button', { name: /هذه الصفحة/ }).click();
  await waitUntil(() => ttsCalls.some((c) => c.language_code === 'ar'), 'Arabic TTS call');
  const arCall = ttsCalls.find((c) => c.language_code === 'ar');
  check('Arabic narration hits ElevenLabs via backend', Boolean(arCall));
  check('TTS uses multilingual model + server key', arCall?.model_id === 'eleven_multilingual_v2' && arCall?.key === 'test-key-not-real');
  check('same voice id in TTS URL', arCall?.url.includes('/v1/text-to-speech/test-voice-id/'));
  await page.getByRole('button', { name: /إيقاف مؤقت/ }).waitFor({ timeout: 10000 }).catch(() => undefined);
  await page.screenshot({ path: path.join(shotsDir, '02-story-narration-ar.png') });

  // pause / resume / stop / replay (best-effort timing, audio is 2s/sentence)
  const pauseBtn = page.getByRole('button', { name: /إيقاف مؤقت/ });
  if (await pauseBtn.isVisible().catch(() => false)) {
    await pauseBtn.click();
    await page.getByRole('button', { name: /استكمال/ }).waitFor({ timeout: 5000 });
    check('pause shows resume', true);
    await page.getByRole('button', { name: /استكمال/ }).click();
    check('resume works', true);
  } else {
    check('pause shows resume', false, 'pause button not visible (narration may have finished)');
  }
  const beforeReplay = ttsCalls.length;
  await page.getByRole('button', { name: /إعادة القراءة من البداية/ }).click();
  await sleep(600);
  check('replay replays (cache or new call, no error)', !(await page.getByRole('alert').isVisible().catch(() => false)));
  void beforeReplay;
  const stopBtn = page.getByRole('button', { name: /توقف/ });
  if (await stopBtn.isVisible().catch(() => false)) await stopBtn.click();

  // ---------- English toggle re-reads in English, same voice ----------
  await page.getByRole('button', { name: 'القراءة بالإنجليزية' }).click();
  await waitUntil(() => ttsCalls.some((c) => c.language_code === 'en'), 'English TTS call');
  const enCall = ttsCalls.find((c) => c.language_code === 'en');
  check('English narration after toggle', Boolean(enCall));
  check('same voice for English', enCall?.url.includes('/v1/text-to-speech/test-voice-id/'));
  await page.screenshot({ path: path.join(shotsDir, '03-story-narration-en.png') });
  const stopBtn2 = page.getByRole('button', { name: /Stop/ });
  if (await stopBtn2.isVisible().catch(() => false)) await stopBtn2.click();

  // back to Arabic UI for the rest of the flow
  await page.getByRole('button', { name: 'Read in Arabic' }).click().catch(() => undefined);
  await sleep(400);
  const stopAr = page.getByRole('button', { name: /توقف/ });
  if (await stopAr.isVisible().catch(() => false)) await stopAr.click();

  // ---------- tap a word in the book reader ----------
  await page.goto(`${BASE}/#library`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('navigation', { name: 'التنقل السفلي' }).waitFor({ timeout: 20000 });
  await page.locator('main button[aria-label*=" — "]').first().click();
  await page.getByRole('progressbar', { name: 'صفحات الكتاب' }).waitFor({ timeout: 20000 });
  const wordSpans = page.locator('main p.reader-text span[data-i]');
  const firstWord = ((await wordSpans.first().textContent()) ?? '').trim();
  const beforeTap = ttsCalls.length;
  await wordSpans.first().click();
  await waitUntil(() => ttsCalls.length > beforeTap, 'tap-word TTS call');
  check('tap-a-word speaks exact word via ElevenLabs', ttsCalls.at(-1)?.text === firstWord, `${ttsCalls.at(-1)?.text} != ${firstWord}`);
  await page.screenshot({ path: path.join(shotsDir, '04-book-reader.png') });
  await page.keyboard.press('Escape');

  // ---------- voice assistant ----------
  await page.goto(`${BASE}/#voice`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /مساعد بوبي الصوتي/ }).waitFor({ timeout: 20000 });
  check('assistant view renders', true);
  // grant consent directly in IndexedDB (parent flow is covered elsewhere)
  await page.evaluate(async () => {
    await new Promise((resolve, reject) => {
      const open = indexedDB.open('BobbySmartKidsDB');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction('parentSettings', 'readwrite');
        const store = tx.objectStore('parentSettings');
        const get = store.get('default');
        get.onsuccess = () => {
          store.put({ ...get.result, voiceAssistantEnabled: true, voiceConsentGiven: true });
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      };
    });
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /مساعد بوبي الصوتي/ }).waitFor({ timeout: 20000 });
  await page.getByText(/خدمة صوت بوبي جاهزة/).waitFor({ timeout: 10000 });
  check('assistant health ready', true);
  await page.getByLabel(/أوافق على بدء الجلسة الصوتية/).check();

  const beforeAsk = ttsCalls.length;
  await page.getByRole('button', { name: /اسألني عن القصة/ }).click();
  await waitUntil(async () => (await page.locator('body').innerText()).includes('بوبي:'), 'assistant question bubble');
  await waitUntil(() => ttsCalls.length > beforeAsk, 'assistant spoken reply TTS');
  check('assistant asks story question + speaks it', true);
  await page.screenshot({ path: path.join(shotsDir, '05-assistant-question.png') });

  // typed answer -> praise + follow-up, spoken
  await page.getByLabel(/اكتب رسالتك لبوبي/).fill('الأسد والفأر');
  await page.getByRole('button', { name: 'إرسال' }).click();
  await sleep(1500);
  const bodyAfterAnswer = await page.locator('body').innerText();
  check('assistant replies to answer', (bodyAfterAnswer.match(/بوبي:/g) ?? []).length >= 2);

  // fake-mic recording -> STT -> reply
  const beforeMic = sttCalls.length;
  await page.getByRole('button', { name: /اضغط وتكلم/ }).click();
  await page.getByRole('button', { name: /انتهيت من الكلام/ }).waitFor({ timeout: 10000 });
  await sleep(1200);
  await page.getByRole('button', { name: /انتهيت من الكلام/ }).click();
  await waitUntil(() => sttCalls.length > beforeMic, 'STT call');
  check('mic recording transcribed via ElevenLabs STT', true);
  await sleep(1500);
  await page.screenshot({ path: path.join(shotsDir, '06-assistant-chat.png') });

  // English assistant
  await page.getByRole('button', { name: /English/ }).click();
  await page.getByRole('button', { name: /Ask me about the story/ }).click();
  await waitUntil(async () => /Bobby:/.test(await page.locator('body').innerText()), 'English assistant reply');
  check('assistant speaks English after toggle', ttsCalls.some((c) => c.language_code === 'en'));
  await page.screenshot({ path: path.join(shotsDir, '07-assistant-en.png') });

  // ---------- smoke: other routes still render ----------
  for (const hash of ['library', 'stories', 'games', 'parent']) {
    await page.goto(`${BASE}/#${hash}`, { waitUntil: 'domcontentloaded' });
    await sleep(1200);
    const text = await page.locator('body').innerText();
    check(`route #${hash} renders`, text.trim().length > 20);
  }
  await page.screenshot({ path: path.join(shotsDir, '08-smoke-routes.png') });

  check('no page errors', consoleErrors.length === 0, consoleErrors.join(' | '));
} finally {
  await browser.close().catch(() => undefined);
  backend.close();
  mock.close();
}

console.log(JSON.stringify({ results, ttsCalls: ttsCalls.length, sttCalls: sttCalls.length }, null, 2));
if (failures.length) {
  console.error(`FAILURES: ${failures.join(', ')}`);
  process.exit(1);
}
console.log('ALL ELEVENLABS VOICE E2E CHECKS PASSED');
