// ElevenLabs voice client.
//
// The browser NEVER talks to ElevenLabs directly and never sees an API key.
// All calls go to our own backend (server/), which holds ELEVENLABS_API_KEY
// in server/.env. When the frontend is served by that backend (the normal
// deployment) the API is same-origin; when the frontend is hosted statically
// (e.g. GitHub Pages) set VITE_VOICE_API_URL to the deployed backend origin.

import type { Lang } from '../../types/models';
import { detectTextLang } from '../../utils/langDetect';

const API_BASE = ((import.meta.env.VITE_VOICE_API_URL as string | undefined) ?? '').replace(/\/$/, '');

export class VoiceServiceError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function voiceErrorMessage(lang: Lang, err: unknown): string {
  if (err instanceof VoiceServiceError) return err.message;
  return lang === 'ar'
    ? 'خدمة الصوت غير متاحة الآن. تأكد من الاتصال بالإنترنت وحاول مرة أخرى.'
    : 'The voice service is unavailable right now. Check your connection and try again.';
}

async function parseError(res: Response, lang: Lang): Promise<VoiceServiceError> {
  let code = 'voice_error';
  let message = '';
  try {
    const data = (await res.json()) as { error?: { code?: string; messageAr?: string; messageEn?: string; message?: string | { ar?: string; en?: string } } };
    code = data.error?.code ?? code;
    const nested = typeof data.error?.message === 'object' ? data.error.message : undefined;
    message =
      (lang === 'ar' ? data.error?.messageAr ?? nested?.ar : data.error?.messageEn ?? nested?.en) ??
      (typeof data.error?.message === 'string' ? data.error.message : '');
  } catch {
    /* non-JSON error body */
  }
  if (!message) {
    message =
      res.status === 503
        ? lang === 'ar'
          ? 'خدمة الصوت غير مُعدّة بعد على الخادم. أضف مفتاح ElevenLabs في ملف server/.env ثم أعد تشغيل الخادم.'
          : 'The voice service is not configured on the server yet. Add the ElevenLabs key to server/.env and restart the server.'
        : lang === 'ar'
          ? 'حدثت مشكلة في خدمة الصوت. حاول مرة أخرى بعد قليل.'
          : 'Something went wrong with the voice service. Please try again shortly.';
  }
  return new VoiceServiceError(res.status, code, message);
}

export interface VoiceHealth {
  ok: boolean;
  configured: boolean;
  model?: string;
  sttModel?: string;
}

export async function fetchVoiceHealth(): Promise<VoiceHealth> {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new VoiceServiceError(res.status, 'health_failed', 'Voice service health check failed');
  return (await res.json()) as VoiceHealth;
}

// In-memory audio cache so replaying a page/word is instant and free.
const audioCache = new Map<string, Blob>();
const MAX_CACHE_ENTRIES = 60;

function cacheKey(text: string, lang: Lang, speed: number): string {
  return `${lang}|${speed}|${text}`;
}

/** Fetch narration audio for a text chunk (cached). Throws VoiceServiceError. */
export async function fetchSpeechAudio(text: string, uiLang: Lang, speed = 0.95): Promise<Blob> {
  // The text's own script decides the voice/language_code, not the UI toggle:
  // Arabic text is always narrated in Arabic (see utils/langDetect).
  const lang = detectTextLang(text, uiLang);
  const key = cacheKey(text, lang, speed);
  const hit = audioCache.get(key);
  if (hit) return hit;
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang, speed }),
    });
  } catch {
    throw new VoiceServiceError(
      0,
      'network',
      lang === 'ar'
        ? 'تعذر الوصول إلى خادم الصوت. تأكد أن الخادم يعمل وأنك متصل بالإنترنت.'
        : 'Could not reach the voice server. Make sure the server is running and you are online.',
    );
  }
  if (!res.ok) throw await parseError(res, lang);
  const blob = await res.blob();
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = audioCache.keys().next().value;
    if (oldest) audioCache.delete(oldest);
  }
  audioCache.set(key, blob);
  return blob;
}

/** Warm the cache for an upcoming chunk (fire and forget). */
export function prefetchSpeech(text: string, lang: Lang, speed = 0.95): void {
  if (!text.trim()) return;
  void fetchSpeechAudio(text, lang, speed).catch(() => undefined);
}

export interface StoryContext {
  title: string;
  description?: string;
  pages?: string[];
}

export interface AssistantReply {
  reply: string;
  intent?: string;
  question?: string;
}

export async function askAssistant(input: {
  message: string;
  lang: Lang;
  storyContext?: StoryContext;
  history?: { role: 'user' | 'bobby'; text: string }[];
}): Promise<AssistantReply> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/assistant/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  } catch {
    throw new VoiceServiceError(
      0,
      'network',
      input.lang === 'ar'
        ? 'تعذر الوصول إلى المساعد الصوتي الآن. تأكد من الاتصال وحاول مرة أخرى.'
        : 'Could not reach the voice assistant right now. Check your connection and try again.',
    );
  }
  if (!res.ok) throw await parseError(res, input.lang);
  return (await res.json()) as AssistantReply;
}

/** Send recorded audio to the backend for ElevenLabs speech-to-text. */
export async function transcribeAudio(audio: Blob, lang: Lang): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/assistant/transcribe?lang=${lang}`, {
      method: 'POST',
      headers: { 'Content-Type': audio.type || 'audio/webm' },
      body: audio,
    });
  } catch {
    throw new VoiceServiceError(
      0,
      'network',
      lang === 'ar'
        ? 'تعذر إرسال التسجيل الصوتي. تأكد من الاتصال وحاول مرة أخرى.'
        : 'Could not send the voice recording. Check your connection and try again.',
    );
  }
  if (!res.ok) throw await parseError(res, lang);
  const data = (await res.json()) as { text?: string };
  return (data.text ?? '').trim();
}

/**
 * One-shot spoken line player (assistant replies, tapped words).
 * Returns a stop function. Resolves when playback ends.
 */
export function speakLine(
  text: string,
  lang: Lang,
  opts: { speed?: number; volume?: number; onError?: (err: unknown) => void } = {},
): { done: Promise<void>; stop: () => void } {
  let audio: HTMLAudioElement | null = null;
  let url = '';
  let stopped = false;
  const done = (async () => {
    try {
      const blob = await fetchSpeechAudio(text, lang, opts.speed ?? 0.95);
      if (stopped) return;
      url = URL.createObjectURL(blob);
      audio = new Audio(url);
      audio.volume = opts.volume ?? 1;
      await new Promise<void>((resolve) => {
        if (!audio) return resolve();
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      });
    } catch (err) {
      if (!stopped) opts.onError?.(err);
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  })();
  return {
    done,
    stop: () => {
      stopped = true;
      if (audio) {
        audio.pause();
        audio.src = '';
      }
    },
  };
}
