import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  askAssistant,
  fetchSpeechAudio,
  transcribeAudio,
  VoiceServiceError,
} from '../../src/integrations/elevenlabs/client';

const mp3 = new Blob([new Uint8Array([0xff, 0xfb, 0x90, 0x00])], { type: 'audio/mpeg' });

afterEach(() => vi.unstubAllGlobals());

describe('ElevenLabs frontend client (backend-proxied, no key in browser)', () => {
  it('requests Arabic and English TTS from our backend and caches replays', async () => {
    const fetchMock = vi.fn(async () => new Response(mp3, { status: 200, headers: { 'Content-Type': 'audio/mpeg' } }));
    vi.stubGlobal('fetch', fetchMock);

    const ar1 = await fetchSpeechAudio('كان يا ما كان', 'ar');
    const ar2 = await fetchSpeechAudio('كان يا ما كان', 'ar'); // cache hit
    const en = await fetchSpeechAudio('Once upon a time', 'en');
    expect(ar1.type).toBe('audio/mpeg');
    expect(ar2).toBe(ar1);
    expect(en.type).toBe('audio/mpeg');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/api/tts');
    expect(JSON.parse(String(init.body))).toMatchObject({ lang: 'ar' });
    // No provider key or direct provider URL ever leaves the browser.
    expect(JSON.stringify(fetchMock.mock.calls)).not.toMatch(/xi-api-key|api\.elevenlabs\.io|sk_/);
  });

  it('surfaces a clear Arabic error when the service is not configured', async () => {
    vi.stubGlobal('fetch', vi.fn(async () =>
      new Response(JSON.stringify({ error: { code: 'not_configured', messageAr: 'خدمة الصوت غير مُعدّة بعد على الخادم.', messageEn: 'Voice service not configured.' } }), { status: 503 }),
    ));
    await expect(fetchSpeechAudio('نص جديد للاختبار', 'ar')).rejects.toMatchObject({
      status: 503,
    } satisfies Partial<VoiceServiceError>);
  });

  it('assistant chat and transcription go through the backend', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).includes('/api/assistant/chat')) {
        return new Response(JSON.stringify({ reply: 'أحسنت يا بطل! 🌟', intent: 'praise' }), { status: 200 });
      }
      return new Response(JSON.stringify({ text: 'أحب قصة الأسد' }), { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const reply = await askAssistant({ message: 'الأسد', lang: 'ar', storyContext: { title: 'الأسد والفأر' } });
    expect(reply.reply).toContain('أحسنت');
    const text = await transcribeAudio(new Blob(['x'], { type: 'audio/webm' }), 'ar');
    expect(text).toBe('أحب قصة الأسد');
  });
});
