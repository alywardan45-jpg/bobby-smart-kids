// @vitest-environment node
/**
 * Simulates the Vercel serverless entry (api/[...path].mjs) locally:
 * wraps the exported (req, res) handler in a plain http server and runs it
 * against a mock ElevenLabs API — no real key, localhost only.
 */
import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const FAKE_MP3 = Buffer.concat([
  Buffer.from('ID3'),
  Buffer.from([0xff, 0xfb, 0x90, 0x00]),
  Buffer.alloc(64, 7),
]);

function listen(server: http.Server): Promise<string> {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address() as { port: number };
      resolve(`http://127.0.0.1:${address.port}`);
    });
  });
}

let mock: http.Server;
let app: http.Server;
let baseUrl = '';
const upstreamCalls: string[] = [];

beforeAll(async () => {
  mock = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c as Buffer));
    req.on('end', () => {
      upstreamCalls.push(req.url ?? '');
      if (req.url?.startsWith('/v1/text-to-speech/')) {
        res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
        res.end(FAKE_MP3);
      } else if (req.url === '/v1/speech-to-text') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ text: 'hello bobby' }));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end('{}');
      }
    });
  });
  const mockBaseUrl = await listen(mock);

  process.env.ELEVENLABS_API_KEY = 'test-key-not-real';
  process.env.ELEVENLABS_VOICE_ID = 'test-voice-id';
  process.env.ELEVENLABS_API_BASE_URL = mockBaseUrl;
  process.env.ALLOWED_ORIGINS = 'https://alywardan45-jpg.github.io';
  process.env.VERCEL = '1';

  // api/*.mjs ships without type declarations; plain Node ESM.
  // @ts-ignore
  const mod = await import('../../api/[...path].mjs');
  expect(mod.config.maxDuration).toBe(60);
  app = http.createServer(mod.default);
  baseUrl = await listen(app);
});

afterAll(async () => {
  delete process.env.ELEVENLABS_API_KEY;
  delete process.env.ELEVENLABS_VOICE_ID;
  delete process.env.ELEVENLABS_API_BASE_URL;
  delete process.env.ALLOWED_ORIGINS;
  delete process.env.VERCEL;
  await Promise.all([
    new Promise<void>((r) => app.close(() => r())),
    new Promise<void>((r) => mock.close(() => r())),
  ]);
});

describe('Vercel handler', () => {
  it('GET /api/health reports configured', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.configured).toBe(true);
  });

  it('POST /api/tts works in Arabic and English, then cache-hits', async () => {
    // Unique text per run: the /tmp disk cache persists between runs.
    const stamp = Date.now();
    for (const [text, lang] of [
      [`مرحبا يا أصدقاء ${stamp}`, 'ar'],
      [`Hello friends ${stamp}`, 'en'],
    ] as const) {
      const res = await fetch(`${baseUrl}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang }),
      });
      expect(res.status).toBe(200);
      expect(res.headers.get('x-cache')).toBe('MISS');
      expect(Buffer.from(await res.arrayBuffer()).equals(FAKE_MP3)).toBe(true);
    }
    const again = await fetch(`${baseUrl}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: `مرحبا يا أصدقاء ${stamp}`, lang: 'ar' }),
    });
    expect(again.headers.get('x-cache')).toBe('HIT');
  });

  it('POST /api/assistant/transcribe accepts raw audio', async () => {
    const res = await fetch(`${baseUrl}/api/assistant/transcribe?lang=en`, {
      method: 'POST',
      headers: { 'Content-Type': 'audio/webm' },
      body: Buffer.from([1, 2, 3, 4]),
    });
    expect(res.status).toBe(200);
    expect((await res.json()).text).toBe('hello bobby');
  });

  it('POST /api/assistant/chat answers', async () => {
    const res = await fetch(`${baseUrl}/api/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'hello', lang: 'en' }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(typeof (body.reply ?? body.text ?? body.message)).toBe('string');
  });

  it('non-API paths 404 (Vercel serves static dist itself)', async () => {
    const res = await fetch(`${baseUrl}/`);
    expect(res.status).toBe(404);
  });
});
