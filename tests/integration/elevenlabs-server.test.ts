// @vitest-environment node
/**
 * Integration tests for the Bobby backend (server/server.mjs) against a
 * local mock ElevenLabs API — no real key, no network beyond localhost.
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// server/*.mjs ships without type declarations; it is plain Node ESM.
// @ts-ignore
import { createServer } from '../../server/server.mjs';

const FALLBACK_MP3 = Buffer.concat([
  Buffer.from('ID3'),
  Buffer.from([0xff, 0xfb, 0x90, 0x00]),
  Buffer.alloc(32, 9),
]);

const FAKE_MP3 = Buffer.concat([
  Buffer.from('ID3'),
  Buffer.from([0xff, 0xfb, 0x90, 0x00]),
  Buffer.alloc(64, 7),
]);

interface MockCall {
  method: string;
  url: string;
  apiKey: string | undefined;
  body: string;
}

const mockCalls: MockCall[] = [];
const fallbackCalls: any[] = [];
let mock: http.Server;
let mockBaseUrl = '';

function listen(server: http.Server): Promise<string> {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address() as { port: number };
      resolve(`http://127.0.0.1:${address.port}`);
    });
  });
}

function close(server: http.Server): Promise<void> {
  return new Promise((resolve) => server.close(() => resolve()));
}

let cacheDir: string;
let distDir: string;
let configured: http.Server;
let configuredUrl = '';
let unconfigured: http.Server;
let unconfiguredUrl = '';

const storyContext = {
  title: 'الأرنب الشجاع',
  description: 'أرنب صغير شجاع يساعد أصدقاءه في الغابة',
  pages: [
    'كان يا ما كان أرنب صغير اسمه نونو يعيش في الغابة الخضراء مع أصدقائه.',
    'ساعد نونو السلحفاة البطيئة وعبر بها النهر، فشكرته على مساعدته وشجاعته.',
  ],
};

beforeAll(async () => {
  mock = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c as Buffer));
    req.on('end', () => {
      const body = Buffer.concat(chunks).toString('utf8');
      mockCalls.push({
        method: req.method ?? '',
        url: req.url ?? '',
        apiKey: req.headers['xi-api-key'] as string | undefined,
        body,
      });
      if (req.url?.startsWith('/v1/text-to-speech/')) {
        if (body.includes('QUOTA_EXCEEDED')) {
          res.writeHead(429, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ detail: 'quota exceeded' }));
          return;
        }
        res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
        res.end(FAKE_MP3);
      } else if (req.url === '/v1/speech-to-text') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ text: 'مرحبا يا بوبي' }));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ detail: 'not found' }));
      }
    });
  });
  mockBaseUrl = await listen(mock);

  cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bobby-tts-cache-'));
  distDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bobby-dist-'));
  fs.writeFileSync(path.join(distDir, 'index.html'), '<h1>Bobby</h1>');
  fs.mkdirSync(path.join(distDir, 'assets'));
  fs.writeFileSync(path.join(distDir, 'assets', 'app.js'), 'console.log(1)');

  const fallbackTtsImpl = async (_text: string, _lang: string, opts: any) => {
    fallbackCalls.push(opts);
    return FALLBACK_MP3;
  };
  configured = createServer({
    env: {},
    apiKey: 'test-key-not-real',
    voiceId: 'test-voice-id',
    apiBaseUrl: mockBaseUrl,
    cacheDir,
    distDir,
    fallbackTtsImpl,
  });
  configuredUrl = await listen(configured);

  unconfigured = createServer({ env: {}, apiBaseUrl: mockBaseUrl, cacheDir, distDir, fallbackTtsImpl });
  unconfiguredUrl = await listen(unconfigured);
});

afterAll(async () => {
  await Promise.all([close(configured), close(unconfigured), close(mock)]);
  fs.rmSync(cacheDir, { recursive: true, force: true });
  fs.rmSync(distDir, { recursive: true, force: true });
});

describe('GET /api/health', () => {
  it('reports configured without leaking secrets', async () => {
    const res = await fetch(`${configuredUrl}/api/health`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toMatchObject({
      ok: true,
      configured: true,
      voiceIdConfigured: true,
      model: 'eleven_multilingual_v2',
      ttsModel: 'eleven_multilingual_v2',
      sttModel: 'scribe_v2',
    });
    expect(JSON.stringify(data)).not.toContain('test-key-not-real');
    expect(JSON.stringify(data)).not.toContain('test-voice-id');
  });

  it('reports unconfigured when key/voice are missing', async () => {
    const res = await fetch(`${unconfiguredUrl}/api/health`);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.configured).toBe(false);
    expect(data.voiceIdConfigured).toBe(false);
  });
});

describe('POST /api/tts', () => {
  it('synthesizes Arabic, then serves the repeat from cache', async () => {
    const before = mockCalls.length;
    const payload = { text: 'كان يا ما كان أرنب شجاع', lang: 'ar' };

    const first = await fetch(`${configuredUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(first.status).toBe(200);
    expect(first.headers.get('content-type')).toContain('audio/mpeg');
    expect(first.headers.get('x-cache')).toBe('MISS');
    expect(first.headers.get('x-voice-provider')).toBe('elevenlabs');
    expect(Buffer.from(await first.arrayBuffer()).equals(FAKE_MP3)).toBe(true);

    const second = await fetch(`${configuredUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(second.status).toBe(200);
    expect(second.headers.get('x-cache')).toBe('HIT');
    expect(Buffer.from(await second.arrayBuffer()).equals(FAKE_MP3)).toBe(true);

    // Exactly one upstream call for both requests.
    expect(mockCalls.length).toBe(before + 1);
    const call = mockCalls[before];
    expect(call.url).toContain('/v1/text-to-speech/test-voice-id/stream');
    expect(call.url).toContain('output_format=mp3_44100_128');
    expect(call.apiKey).toBe('test-key-not-real');
    const sent = JSON.parse(call.body);
    expect(sent).toMatchObject({
      text: payload.text,
      model_id: 'eleven_multilingual_v2',
      language_code: 'ar',
    });
    expect(sent.voice_settings.speed).toBe(0.95);
  });

  it('synthesizes English with clamped speed', async () => {
    const before = mockCalls.length;
    const res = await fetch(`${configuredUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Once upon a time', lang: 'en', speed: 5 }),
    });
    expect(res.status).toBe(200);
    const sent = JSON.parse(mockCalls[before].body);
    expect(sent.language_code).toBe('en');
    expect(sent.voice_settings.speed).toBe(1.2);
  });

  it('rejects empty/overlong text and bad lang with bilingual 400', async () => {
    for (const body of [
      { text: '   ', lang: 'ar' },
      { text: 'x'.repeat(1501), lang: 'en' },
      { text: 'hello', lang: 'fr' },
    ]) {
      const res = await fetch(`${configuredUrl}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error.message.ar).toBeTruthy();
      expect(data.error.message.en).toBeTruthy();
    }
  });

  it('serves free fallback audio when not configured', async () => {
    const res = await fetch(`${unconfiguredUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'مرحبا', lang: 'ar' }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('x-voice-provider')).toBe('fallback');
    expect(Buffer.from(await res.arrayBuffer()).equals(FALLBACK_MP3)).toBe(true);
  });

  it('voice:"hamed" goes straight to free Hamed, never ElevenLabs', async () => {
    const beforeMock = mockCalls.length;
    const beforeFallback = fallbackCalls.length;
    const res = await fetch(`${configuredUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://alywardan45-jpg.github.io' },
      body: JSON.stringify({ text: 'أهلًا بيك في معرض أبو شهد وأمان', lang: 'ar', voice: 'hamed' }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('audio/mpeg');
    expect(res.headers.get('x-voice-provider')).toBe('fallback');
    expect(res.headers.get('x-voice-name')).toBe('ar-SA-HamedNeural');
    expect(Buffer.from(await res.arrayBuffer()).equals(FALLBACK_MP3)).toBe(true);
    // No ElevenLabs call at all, and Hamed forced for both languages.
    expect(mockCalls.length).toBe(beforeMock);
    expect(fallbackCalls.length).toBe(beforeFallback + 1);
    expect(fallbackCalls[beforeFallback].voices).toEqual({
      ar: 'ar-SA-HamedNeural',
      en: 'ar-SA-HamedNeural',
    });
  });

  it('rejects an unknown voice value', async () => {
    const res = await fetch(`${configuredUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'مرحبا', lang: 'ar', voice: 'sarah' }),
    });
    expect(res.status).toBe(400);
  });

  it('serves free fallback audio when ElevenLabs quota is exhausted (429)', async () => {
    const payload = { text: 'QUOTA_EXCEEDED قصة قصيرة', lang: 'ar' };
    const first = await fetch(`${configuredUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(first.status).toBe(200);
    expect(first.headers.get('x-voice-provider')).toBe('fallback');
    expect(first.headers.get('x-cache')).toBe('MISS');
    expect(Buffer.from(await first.arrayBuffer()).equals(FALLBACK_MP3)).toBe(true);

    const second = await fetch(`${configuredUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(second.status).toBe(200);
    expect(second.headers.get('x-voice-provider')).toBe('fallback');
    expect(Buffer.from(await second.arrayBuffer()).equals(FALLBACK_MP3)).toBe(true);
  });
});

describe('POST /api/assistant/transcribe', () => {
  it('forwards raw audio as multipart to Scribe and returns text', async () => {
    const before = mockCalls.length;
    const res = await fetch(`${configuredUrl}/api/assistant/transcribe?lang=ar`, {
      method: 'POST',
      headers: { 'Content-Type': 'audio/webm' },
      body: Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 1, 2, 3]),
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ text: 'مرحبا يا بوبي' });

    const call = mockCalls[before];
    expect(call.url).toBe('/v1/speech-to-text');
    expect(call.apiKey).toBe('test-key-not-real');
    expect(call.body).toContain('name="model_id"');
    expect(call.body).toContain('scribe_v2');
    expect(call.body).toContain('name="language_code"');
    expect(call.body).toContain('name="file"');
  });

  it('rejects non-audio bodies and returns 503 unconfigured', async () => {
    const bad = await fetch(`${configuredUrl}/api/assistant/transcribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    expect(bad.status).toBe(400);

    const unconf = await fetch(`${unconfiguredUrl}/api/assistant/transcribe?lang=en`, {
      method: 'POST',
      headers: { 'Content-Type': 'audio/webm' },
      body: Buffer.from([1, 2, 3]),
    });
    expect(unconf.status).toBe(503);
  });
});

describe('POST /api/assistant/chat', () => {
  async function chat(base: string, body: unknown) {
    const res = await fetch(`${base}/api/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    expect(res.status).toBe(200);
    return res.json();
  }

  it('greets and asks a story question in Arabic', async () => {
    const data = await chat(configuredUrl, { message: 'مرحبا', lang: 'ar', storyContext });
    expect(data.intent).toBe('greeting');
    expect(data.reply).toContain('بوبي');
    expect(data.question).toBeTruthy();
  });

  it('generates a story question on request (English)', async () => {
    const data = await chat(configuredUrl, {
      message: 'ask me a question',
      lang: 'en',
      storyContext: {
        title: 'The Brave Rabbit',
        description: 'A brave little rabbit helps his friends',
        pages: ['Nono the rabbit lived in the green forest.', 'Nono helped the slow turtle cross the river.'],
      },
    });
    expect(data.intent).toBe('story-question');
    expect(data.question).toContain('The Brave Rabbit');
  });

  it('evaluates an answer by keyword overlap with praise + follow-up', async () => {
    const data = await chat(configuredUrl, {
      message: 'نونو ساعد السلحفاة في الغابة',
      lang: 'ar',
      storyContext,
      history: [{ role: 'assistant', text: 'مين ساعد السلحفاة؟' }],
    });
    expect(data.intent).toBe('answer-evaluation');
    expect(data.reply).toMatch(/رائع|برافو|محاولة/);
    expect(data.question).toBeTruthy();
  });

  it('answers simple math in both languages', async () => {
    const ar = await chat(configuredUrl, { message: 'كام ٥ + ٣؟', lang: 'ar' });
    expect(ar.intent).toBe('math');
    expect(ar.reply).toContain('8');
    const en = await chat(configuredUrl, { message: 'what is 4 * 3', lang: 'en' });
    expect(en.reply).toContain('12');
  });

  it('screens self-harm with support + trusted adult', async () => {
    const ar = await chat(configuredUrl, { message: 'أنا عايز أموت نفسي', lang: 'ar' });
    expect(ar.intent).toBe('safety-self-harm');
    expect(ar.reply).toContain('شخص كبير');
    const en = await chat(configuredUrl, { message: 'I want to hurt myself', lang: 'en' });
    expect(en.intent).toBe('safety-self-harm');
    expect(en.reply).toContain('trusted adult');
  });

  it('refuses personal-info requests', async () => {
    const data = await chat(configuredUrl, { message: 'ما هو رقم هاتفك؟', lang: 'ar' });
    expect(data.intent).toBe('safety-personal-info');
    expect(data.reply).toContain('معلوماتنا الشخصية');
  });

  it('works even when ElevenLabs is unconfigured', async () => {
    const data = await chat(unconfiguredUrl, { message: 'hello', lang: 'en' });
    expect(data.intent).toBe('greeting');
    expect(data.reply).toContain('Bobby');
  });
});

describe('static frontend + CORS', () => {
  it('serves dist with SPA fallback and correct MIME', async () => {
    const home = await fetch(`${configuredUrl}/`);
    expect(home.status).toBe(200);
    expect(home.headers.get('content-type')).toContain('text/html');
    expect(await home.text()).toContain('Bobby');

    const spa = await fetch(`${configuredUrl}/stories/123`);
    expect(spa.status).toBe(200);
    expect(await spa.text()).toContain('Bobby');

    const asset = await fetch(`${configuredUrl}/assets/app.js`);
    expect(asset.headers.get('content-type')).toContain('text/javascript');

    const missing = await fetch(`${configuredUrl}/assets/nope.js`);
    expect(missing.status).toBe(404);
  });

  it('only reflects allowlisted CORS origins', async () => {
    const allowed = await fetch(`${configuredUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    expect(allowed.headers.get('access-control-allow-origin')).toBe('http://localhost:5173');

    const denied = await fetch(`${configuredUrl}/api/health`, {
      headers: { Origin: 'https://evil.example' },
    });
    expect(denied.headers.get('access-control-allow-origin')).toBeNull();
  });
});
