/**
 * Bobby Smart Kids — backend server (dependency-free Node, ESM).
 *
 * Replaces the old token-broker. Responsibilities:
 *   - Serve the built frontend from ../dist (SPA fallback, correct MIME).
 *   - Proxy ElevenLabs Text-to-Speech and Speech-to-Text so the API key
 *     lives ONLY here, in server/.env — never in the browser bundle.
 *   - Answer the voice assistant locally (assistant-engine.mjs, no LLM).
 *
 * Run:  node server/server.mjs          (PORT/HOST from server/.env)
 * Tests import { createServer } and listen on an ephemeral port themselves.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createAssistantReply } from './assistant-engine.mjs';
import { FALLBACK_VOICES, synthesizeFallback } from './fallback-tts.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const DEFAULTS = {
  port: 8787,
  host: '0.0.0.0',
  apiBaseUrl: 'https://api.elevenlabs.io',
  ttsModel: 'eleven_multilingual_v2',
  sttModel: 'scribe_v2',
  distDir: path.resolve(__dirname, '../dist'),
  cacheDir: path.join(__dirname, '.cache'),
  allowedOrigins: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
    'http://localhost:8787',
    'http://127.0.0.1:8787',
  ],
  rateLimitMax: 120,
  rateLimitWindowMs: 60_000,
  ttsTimeoutMs: 30_000,
  sttTimeoutMs: 60_000,
  maxTtsChars: 1500,
  maxAudioBytes: 10 * 1024 * 1024,
  memoryCacheMaxEntries: 64,
};

/** Minimal .env parser (no dotenv dependency). Does not override real env. */
export function loadEnvFile(envPath = path.join(__dirname, '.env'), target = process.env) {
  let raw;
  try {
    raw = fs.readFileSync(envPath, 'utf8');
  } catch {
    return {}; // no .env yet — health will report configured:false
  }
  const parsed = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim().replace(/^export\s+/, '');
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, '').trim();
    }
    if (!key) continue;
    parsed[key] = value;
    if (target[key] === undefined) target[key] = value;
  }
  return parsed;
}

function pick(config, camel, envName, env) {
  if (config[camel] !== undefined) return config[camel];
  if (config[envName] !== undefined) return config[envName];
  return env[envName];
}

function toPositiveInt(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

/** Normalise user/env config into the shape the handlers use. */
export function resolveConfig(config = {}, env = process.env) {
  const allowedRaw = pick(config, 'allowedOrigins', 'ALLOWED_ORIGINS', env);
  const allowedOrigins = Array.isArray(allowedRaw)
    ? allowedRaw.map((o) => String(o).trim()).filter(Boolean)
    : typeof allowedRaw === 'string' && allowedRaw.trim()
      ? allowedRaw.split(',').map((o) => o.trim()).filter(Boolean)
      : [...DEFAULTS.allowedOrigins];

  return {
    port: toPositiveInt(pick(config, 'port', 'PORT', env), DEFAULTS.port),
    host: pick(config, 'host', 'HOST', env) || DEFAULTS.host,
    apiKey: pick(config, 'apiKey', 'ELEVENLABS_API_KEY', env) || '',
    voiceId: pick(config, 'voiceId', 'ELEVENLABS_VOICE_ID', env) || '',
    ttsModel:
      pick(config, 'ttsModel', 'ELEVENLABS_MODEL_ID', env) ||
      config.modelId ||
      config.model ||
      DEFAULTS.ttsModel,
    sttModel: pick(config, 'sttModel', 'ELEVENLABS_STT_MODEL_ID', env) || DEFAULTS.sttModel,
    apiBaseUrl: (
      pick(config, 'apiBaseUrl', 'ELEVENLABS_API_BASE_URL', env) || DEFAULTS.apiBaseUrl
    ).replace(/\/+$/, ''),
    distDir: config.distDir || DEFAULTS.distDir,
    // Vercel's filesystem is read-only except /tmp; disk cache is best-effort
    // there and the in-memory cache still works within a warm instance.
    cacheDir:
      config.cacheDir ||
      env.CACHE_DIR ||
      (env.VERCEL ? '/tmp/bobby-voice-cache' : DEFAULTS.cacheDir),
    allowedOrigins,
    rateLimitMax: toPositiveInt(
      pick(config, 'rateLimitMax', 'RATE_LIMIT_MAX', env),
      DEFAULTS.rateLimitMax,
    ),
    rateLimitWindowMs: toPositiveInt(
      pick(config, 'rateLimitWindowMs', 'RATE_LIMIT_WINDOW_MS', env),
      DEFAULTS.rateLimitWindowMs,
    ),
    ttsTimeoutMs: toPositiveInt(config.ttsTimeoutMs, DEFAULTS.ttsTimeoutMs),
    sttTimeoutMs: toPositiveInt(config.sttTimeoutMs, DEFAULTS.sttTimeoutMs),
    maxTtsChars: toPositiveInt(config.maxTtsChars, DEFAULTS.maxTtsChars),
    maxAudioBytes: toPositiveInt(config.maxAudioBytes, DEFAULTS.maxAudioBytes),
    memoryCacheMaxEntries: toPositiveInt(
      config.memoryCacheMaxEntries,
      DEFAULTS.memoryCacheMaxEntries,
    ),
    fetchImpl: config.fetchImpl || globalThis.fetch,
    // Free Edge-voice fallback when ElevenLabs is unavailable (quota/auth/
    // upstream failure or no key). Disable with FALLBACK_TTS_ENABLED=false.
    fallbackEnabled:
      config.fallbackEnabled !== undefined
        ? Boolean(config.fallbackEnabled)
        : String(env.FALLBACK_TTS_ENABLED ?? 'true').toLowerCase() !== 'false',
    fallbackVoices: {
      ar: pick(config, 'fallbackVoiceAr', 'FALLBACK_VOICE_AR', env) || FALLBACK_VOICES.ar,
      en: pick(config, 'fallbackVoiceEn', 'FALLBACK_VOICE_EN', env) || FALLBACK_VOICES.en,
    },
    fallbackTtsImpl: config.fallbackTtsImpl || synthesizeFallback,
    fallbackTimeoutMs: toPositiveInt(config.fallbackTimeoutMs, DEFAULTS.ttsTimeoutMs),
  };
}

// ---------------------------------------------------------------- helpers ---

const ERROR_MESSAGES = {
  invalid_request: {
    ar: 'طلب غير صالح. تأكد من البيانات وحاول مرة أخرى.',
    en: 'Invalid request. Please check the data and try again.',
  },
  invalid_text: {
    ar: 'النص فارغ أو طويل جدًا (الحد الأقصى 1500 حرف).',
    en: 'Text is empty or too long (maximum 1500 characters).',
  },
  invalid_lang: {
    ar: 'اللغة يجب أن تكون ar أو en.',
    en: 'Language must be "ar" or "en".',
  },
  invalid_audio: {
    ar: 'يجب إرسال ملف صوتي (audio/*) غير فارغ.',
    en: 'A non-empty audio file (audio/*) is required.',
  },
  payload_too_large: {
    ar: 'الملف كبير جدًا.',
    en: 'Payload too large.',
  },
  not_configured: {
    ar: 'خدمة الصوت غير مهيأة على الخادم بعد. أضف ELEVENLABS_API_KEY و ELEVENLABS_VOICE_ID في server/.env.',
    en: 'Voice service is not configured on the server yet. Add ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID to server/.env.',
  },
  upstream_auth: {
    ar: 'فشل التحقق من خدمة الصوت. تأكد من مفتاح ElevenLabs على الخادم.',
    en: 'Voice service authentication failed. Check the ElevenLabs API key on the server.',
  },
  upstream_rate_limited: {
    ar: 'خدمة الصوت مشغولة الآن (تم تجاوز الحد). حاول بعد قليل.',
    en: 'Voice service is rate-limited right now. Please try again shortly.',
  },
  upstream_error: {
    ar: 'حدث خطأ في خدمة الصوت. حاول مرة أخرى.',
    en: 'The voice service returned an error. Please try again.',
  },
  upstream_timeout: {
    ar: 'انتهت مهلة خدمة الصوت. حاول مرة أخرى.',
    en: 'The voice service timed out. Please try again.',
  },
  rate_limited: {
    ar: 'طلبات كثيرة جدًا. انتظر قليلًا وحاول مرة أخرى.',
    en: 'Too many requests. Please wait a moment and try again.',
  },
  not_found: {
    ar: 'غير موجود.',
    en: 'Not found.',
  },
  method_not_allowed: {
    ar: 'طريقة الطلب غير مسموحة.',
    en: 'Method not allowed.',
  },
  dist_missing: {
    ar: 'واجهة الموقع غير مبنية بعد. شغّل npm run build أولًا.',
    en: 'Frontend build not found. Run `npm run build` first.',
  },
  internal_error: {
    ar: 'حدث خطأ داخلي في الخادم.',
    en: 'Internal server error.',
  },
};

function sendJson(res, status, body, extraHeaders = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    ...extraHeaders,
  });
  res.end(payload);
}

function sendError(res, status, code, extraHeaders = {}) {
  const message = ERROR_MESSAGES[code] ?? ERROR_MESSAGES.internal_error;
  sendJson(
    res,
    status,
    { ok: false, error: { code, message: { ar: message.ar, en: message.en } } },
    extraHeaders,
  );
}

function applyCors(req, res, cfg) {
  const origin = req.headers.origin;
  if (!origin) return;
  const allowed = cfg.allowedOrigins.includes('*') || cfg.allowedOrigins.includes(origin);
  if (!allowed) return;
  res.setHeader('Access-Control-Allow-Origin', cfg.allowedOrigins.includes('*') ? '*' : origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Lang, X-Language');
  res.setHeader('Access-Control-Expose-Headers', 'X-Cache, X-Voice-Provider, X-Voice-Name');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        const err = new Error('payload_too_large');
        err.code = 'payload_too_large';
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJson(req, maxBytes = 256 * 1024) {
  const body = await readBody(req, maxBytes);
  if (!body.length) return {};
  return JSON.parse(body.toString('utf8'));
}

function upstreamError(res, status) {
  if (status === 429) return sendError(res, 429, 'upstream_rate_limited');
  if (status === 401 || status === 403) return sendError(res, 502, 'upstream_auth');
  return sendError(res, 502, 'upstream_error');
}

async function fetchWithTimeout(cfg, url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await cfg.fetchImpl(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function isTimeout(err) {
  return err?.name === 'AbortError' || err?.name === 'TimeoutError';
}

function validLang(value) {
  return value === 'ar' || value === 'en';
}

function detectLang(text, fallback = 'ar') {
  // Mirror of src/utils/langDetect.ts: the text's script decides. Arabic
  // text must never be synthesized with language_code=en / the English
  // fallback voice (Aria), which pronounces Arabic as English.
  const arCount = (text ?? '').match(/[\u0600-\u06FF]/g)?.length ?? 0;
  const latinCount = (text ?? '').match(/[A-Za-z]/g)?.length ?? 0;
  if (arCount === 0 && latinCount === 0) return fallback;
  if (arCount === 0) return 'en';
  if (latinCount === 0) return 'ar';
  return arCount / (arCount + latinCount) >= 0.25 ? 'ar' : 'en';
}

// -------------------------------------------------------------------- TTS ---

async function handleTts(req, res, cfg, memoryCache) {
  let body;
  try {
    body = await readJson(req);
  } catch (err) {
    return sendError(res, err.code === 'payload_too_large' ? 413 : 400,
      err.code === 'payload_too_large' ? 'payload_too_large' : 'invalid_request');
  }

  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (!text || text.length > cfg.maxTtsChars) return sendError(res, 400, 'invalid_text');

  if (body.lang !== undefined && body.lang !== null && body.lang !== '' && !validLang(body.lang)) {
    return sendError(res, 400, 'invalid_lang');
  }
  // Script wins over the claimed/UI lang (see detectLang).
  const lang = detectLang(text, validLang(body.lang) ? body.lang : 'ar');

  // Explicit free-voice request (Abu Shahd assistant): voice:"hamed" goes
  // straight to the free Edge Hamed voice, never ElevenLabs/Sarah and
  // never spends credits. Absent voice keeps Bobby's behaviour unchanged.
  if (body.voice !== undefined && body.voice !== null && body.voice !== '' && body.voice !== 'hamed') {
    return sendError(res, 400, 'invalid_request');
  }
  const wantsHamed = body.voice === 'hamed';
  const HAMED_VOICE = 'ar-SA-HamedNeural';

  let speed = 0.95;
  if (body.speed !== undefined && body.speed !== null) {
    if (typeof body.speed !== 'number' || !Number.isFinite(body.speed)) {
      return sendError(res, 400, 'invalid_request');
    }
    speed = Math.min(1.2, Math.max(0.7, body.speed));
  }
  speed = Math.round(speed * 100) / 100;

  const sendAudio = (buffer, cacheState, provider) => {
    res.writeHead(200, {
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length,
      'Cache-Control': 'private, max-age=86400',
      'X-Cache': cacheState,
      'X-Voice-Provider': provider,
      ...(provider === 'fallback'
        ? { 'X-Voice-Name': wantsHamed ? HAMED_VOICE : cfg.fallbackVoices[lang] }
        : {}),
    });
    res.end(buffer);
  };

  const cacheKeyFor = (provider) =>
    crypto
      .createHash('sha256')
      .update(
        JSON.stringify(
          provider === 'elevenlabs'
            ? [provider, text, lang, cfg.voiceId, cfg.ttsModel, speed]
            : [provider, text, lang, wantsHamed ? HAMED_VOICE : cfg.fallbackVoices[lang], speed],
        ),
      )
      .digest('hex');

  const readCache = async (cacheKey) => {
    const fromMemory = memoryCache.get(cacheKey);
    if (fromMemory) {
      memoryCache.delete(cacheKey);
      memoryCache.set(cacheKey, fromMemory);
      return fromMemory;
    }
    try {
      const fromDisk = await fsp.readFile(path.join(cfg.cacheDir, `${cacheKey}.mp3`));
      if (fromDisk.length) {
        remember(memoryCache, cacheKey, fromDisk, cfg.memoryCacheMaxEntries);
        return fromDisk;
      }
    } catch {
      /* cache miss */
    }
    return null;
  };

  const writeCache = (cacheKey, audio) => {
    remember(memoryCache, cacheKey, audio, cfg.memoryCacheMaxEntries);
    fsp
      .mkdir(cfg.cacheDir, { recursive: true })
      .then(() => fsp.writeFile(path.join(cfg.cacheDir, `${cacheKey}.mp3`), audio))
      .catch(() => {}); // disk cache is best-effort
  };

  // Free fallback: keeps narration/assistant speaking when ElevenLabs
  // credits run out or the key is missing. Returns true if audio was sent.
  const tryFallback = async () => {
    if (!cfg.fallbackEnabled) return false;
    const cacheKey = cacheKeyFor('fallback');
    const cached = await readCache(cacheKey);
    if (cached) {
      sendAudio(cached, 'HIT', 'fallback');
      return true;
    }
    try {
      const audio = await cfg.fallbackTtsImpl(text, lang, {
        speed,
        // Hamed for both langs so an explicit hamed request can never
        // come back in another (e.g. female English) voice.
        voices: wantsHamed ? { ar: HAMED_VOICE, en: HAMED_VOICE } : cfg.fallbackVoices,
        timeoutMs: cfg.fallbackTimeoutMs,
      });
      if (!audio?.length) return false;
      writeCache(cacheKey, audio);
      sendAudio(audio, 'MISS', 'fallback');
      return true;
    } catch {
      return false;
    }
  };

  if (wantsHamed) {
    if (await tryFallback()) return;
    // Never fall through to ElevenLabs for an explicit Hamed request.
    return sendError(res, 502, 'upstream_error');
  }

  if (!cfg.apiKey || !cfg.voiceId) {
    if (await tryFallback()) return;
    return sendError(res, 503, 'not_configured');
  }

  const cacheKey = cacheKeyFor('elevenlabs');
  const cachedPrimary = await readCache(cacheKey);
  if (cachedPrimary) return sendAudio(cachedPrimary, 'HIT', 'elevenlabs');

  const url =
    `${cfg.apiBaseUrl}/v1/text-to-speech/${encodeURIComponent(cfg.voiceId)}` +
    `/stream?output_format=mp3_44100_128`;

  let upstream;
  try {
    upstream = await fetchWithTimeout(
      cfg,
      url,
      {
        method: 'POST',
        headers: {
          'xi-api-key': cfg.apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id: cfg.ttsModel,
          language_code: lang,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.15,
            use_speaker_boost: true,
            speed,
          },
        }),
      },
      cfg.ttsTimeoutMs,
    );
  } catch (err) {
    if (await tryFallback()) return;
    return sendError(res, isTimeout(err) ? 504 : 502,
      isTimeout(err) ? 'upstream_timeout' : 'upstream_error');
  }

  if (!upstream.ok) {
    await upstream.text().catch(() => ''); // drain, never forward upstream body
    if (await tryFallback()) return;
    return upstreamError(res, upstream.status);
  }

  const audio = Buffer.from(await upstream.arrayBuffer());
  if (!audio.length) {
    if (await tryFallback()) return;
    return sendError(res, 502, 'upstream_error');
  }

  writeCache(cacheKey, audio);
  return sendAudio(audio, 'MISS', 'elevenlabs');
}

function remember(cache, key, value, maxEntries) {
  cache.set(key, value);
  while (cache.size > maxEntries) {
    cache.delete(cache.keys().next().value);
  }
}

// -------------------------------------------------------------------- STT ---

const AUDIO_EXTENSIONS = {
  'audio/webm': 'webm',
  'audio/mp4': 'mp4',
  'audio/m4a': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/flac': 'flac',
};

async function handleTranscribe(req, res, cfg, url) {
  const contentType = String(req.headers['content-type'] ?? '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (!contentType.startsWith('audio/')) return sendError(res, 400, 'invalid_audio');

  const langParam =
    url.searchParams.get('lang') || req.headers['x-lang'] || req.headers['x-language'] || 'ar';
  if (!validLang(langParam)) return sendError(res, 400, 'invalid_lang');

  if (!cfg.apiKey) return sendError(res, 503, 'not_configured');

  let audio;
  try {
    audio = await readBody(req, cfg.maxAudioBytes);
  } catch (err) {
    return sendError(res, err.code === 'payload_too_large' ? 413 : 400,
      err.code === 'payload_too_large' ? 'payload_too_large' : 'invalid_audio');
  }
  if (!audio.length) return sendError(res, 400, 'invalid_audio');

  const ext = AUDIO_EXTENSIONS[contentType] ?? 'webm';
  const form = new FormData();
  form.append('file', new Blob([audio], { type: contentType }), `recording.${ext}`);
  form.append('model_id', cfg.sttModel);
  form.append('language_code', langParam);

  let upstream;
  try {
    upstream = await fetchWithTimeout(
      cfg,
      `${cfg.apiBaseUrl}/v1/speech-to-text`,
      { method: 'POST', headers: { 'xi-api-key': cfg.apiKey }, body: form },
      cfg.sttTimeoutMs,
    );
  } catch (err) {
    return sendError(res, isTimeout(err) ? 504 : 502,
      isTimeout(err) ? 'upstream_timeout' : 'upstream_error');
  }

  if (!upstream.ok) {
    await upstream.text().catch(() => '');
    return upstreamError(res, upstream.status);
  }

  let data;
  try {
    data = await upstream.json();
  } catch {
    return sendError(res, 502, 'upstream_error');
  }
  return sendJson(res, 200, { text: typeof data?.text === 'string' ? data.text : '' });
}

// --------------------------------------------------------------- assistant ---

async function handleAssistantChat(req, res) {
  let body;
  try {
    body = await readJson(req);
  } catch (err) {
    return sendError(res, err.code === 'payload_too_large' ? 413 : 400,
      err.code === 'payload_too_large' ? 'payload_too_large' : 'invalid_request');
  }
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > 1000) return sendError(res, 400, 'invalid_request');
  if (body.lang !== undefined && body.lang !== null && body.lang !== '' && !validLang(body.lang)) {
    return sendError(res, 400, 'invalid_lang');
  }
  const result = createAssistantReply({
    message,
    lang: body.lang,
    storyContext: body.storyContext,
    history: Array.isArray(body.history) ? body.history.slice(-20) : [],
  });
  return sendJson(res, 200, result);
}

// ------------------------------------------------------------------ static ---

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf',
  '.wasm': 'application/wasm',
  '.map': 'application/json; charset=utf-8',
};

async function serveStatic(req, res, cfg, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return sendError(res, 400, 'invalid_request');
  }
  const distRoot = path.resolve(cfg.distDir);
  let filePath = path.resolve(distRoot, `.${decoded}`);
  if (filePath !== distRoot && !filePath.startsWith(distRoot + path.sep)) {
    return sendError(res, 403, 'not_found');
  }

  let stat = await fsp.stat(filePath).catch(() => null);
  if (stat?.isDirectory()) {
    filePath = path.join(filePath, 'index.html');
    stat = await fsp.stat(filePath).catch(() => null);
  }

  if (!stat?.isFile()) {
    // SPA fallback for extensionless routes; real asset misses stay 404.
    const looksLikeAsset = path.extname(decoded) !== '';
    if (looksLikeAsset) return sendError(res, 404, 'not_found');
    filePath = path.join(distRoot, 'index.html');
    stat = await fsp.stat(filePath).catch(() => null);
    if (!stat?.isFile()) return sendError(res, 503, 'dist_missing');
  }

  const ext = path.extname(filePath).toLowerCase();
  const base = path.basename(filePath);
  const cacheControl =
    base === 'index.html' || base === 'sw.js'
      ? 'no-cache'
      : decoded.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600';

  const headers = {
    'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
    'Cache-Control': cacheControl,
    'Accept-Ranges': 'bytes',
  };

  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, stat.size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1;
    if (start > end || start >= stat.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      return res.end();
    }
    res.writeHead(206, {
      ...headers,
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Content-Length': end - start + 1,
    });
    if (req.method === 'HEAD') return res.end();
    return fs.createReadStream(filePath, { start, end }).pipe(res);
  }

  res.writeHead(200, { ...headers, 'Content-Length': stat.size });
  if (req.method === 'HEAD') return res.end();
  return fs.createReadStream(filePath).pipe(res);
}

// ------------------------------------------------------------------ server ---

/**
 * Build the (req, res) request handler shared by the standalone Node server
 * and serverless hosts (Vercel: api/[...path].mjs). Pass
 * { serveStaticFiles: false } on hosts that serve dist/ themselves.
 */
export function createHandler(config = {}) {
  const cfg = resolveConfig(config, config.env ?? process.env);
  const memoryCache = new Map();
  const rateBuckets = new Map();
  const serveStaticFiles = config.serveStaticFiles !== false;

  function rateLimited(req) {
    const forwarded = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim();
    const ip = forwarded || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let bucket = rateBuckets.get(ip);
    if (!bucket || now >= bucket.resetAt) {
      bucket = { count: 0, resetAt: now + cfg.rateLimitWindowMs };
      rateBuckets.set(ip, bucket);
    }
    bucket.count += 1;
    if (rateBuckets.size > 10_000) {
      for (const [key, value] of rateBuckets) {
        if (now >= value.resetAt) rateBuckets.delete(key);
      }
    }
    return bucket.count > cfg.rateLimitMax
      ? Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
      : 0;
  }

  const handler = async (req, res) => {
    try {
      applyCors(req, res, cfg);
      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
      }

      const url = new URL(req.url ?? '/', 'http://localhost');
      const pathname = url.pathname;

      if (pathname.startsWith('/api/')) {
        const retryAfter = rateLimited(req);
        if (retryAfter) {
          return sendError(res, 429, 'rate_limited', { 'Retry-After': String(retryAfter) });
        }

        if (pathname === '/api/health') {
          if (req.method !== 'GET') return sendError(res, 405, 'method_not_allowed');
          return sendJson(res, 200, {
            ok: true,
            configured: Boolean(cfg.apiKey && cfg.voiceId),
            voiceIdConfigured: Boolean(cfg.voiceId),
            model: cfg.ttsModel,
            ttsModel: cfg.ttsModel,
            sttModel: cfg.sttModel,
            fallbackConfigured: cfg.fallbackEnabled,
          });
        }
        if (pathname === '/api/tts') {
          if (req.method !== 'POST') return sendError(res, 405, 'method_not_allowed');
          return await handleTts(req, res, cfg, memoryCache);
        }
        if (pathname === '/api/assistant/transcribe') {
          if (req.method !== 'POST') return sendError(res, 405, 'method_not_allowed');
          return await handleTranscribe(req, res, cfg, url);
        }
        if (pathname === '/api/assistant/chat') {
          if (req.method !== 'POST') return sendError(res, 405, 'method_not_allowed');
          return await handleAssistantChat(req, res);
        }
        return sendError(res, 404, 'not_found');
      }

      if (!serveStaticFiles) return sendError(res, 404, 'not_found');
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return sendError(res, 405, 'method_not_allowed');
      }
      return await serveStatic(req, res, cfg, pathname);
    } catch (err) {
      console.error('[bobby-server] unhandled error:', err?.message ?? err);
      if (!res.headersSent) return sendError(res, 500, 'internal_error');
      return res.end();
    }
  };

  handler.bobbyConfig = cfg;
  return handler;
}

export function createServer(config = {}) {
  const handler = createHandler(config);
  const server = http.createServer(handler);
  server.bobbyConfig = handler.bobbyConfig;
  return server;
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMain) {
  loadEnvFile();
  const server = createServer();
  const { port, host, apiKey, voiceId, ttsModel, sttModel } = server.bobbyConfig;
  server.listen(port, host, () => {
    console.log(`[bobby-server] listening on http://${host}:${port}`);
    console.log(
      `[bobby-server] ElevenLabs configured: ${Boolean(apiKey && voiceId)} ` +
        `(tts=${ttsModel}, stt=${sttModel})`,
    );
    if (!apiKey || !voiceId) {
      console.log('[bobby-server] Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in server/.env');
    }
  });
}

export default createServer;
