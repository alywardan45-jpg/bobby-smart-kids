/**
 * Free fallback TTS via Microsoft Edge neural voices (msedge-tts).
 *
 * Used only when ElevenLabs is unavailable (quota exhausted, auth/upstream
 * failure, or no API key configured) so story narration and the voice
 * assistant keep speaking instead of erroring. No API key required.
 * Voices: Arabic ar-EG-SalmaNeural, English en-US-AriaNeural (overridable
 * via FALLBACK_VOICE_AR / FALLBACK_VOICE_EN).
 */

export const FALLBACK_VOICES = {
  ar: 'ar-SA-HamedNeural',
  en: 'en-US-AriaNeural',
};

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Synthesize MP3 audio with the Edge fallback voice.
 * @returns {Promise<Buffer>} MP3 bytes
 */
export async function synthesizeFallback(text, lang, { speed = 0.95, voices, timeoutMs = 30_000 } = {}) {
  const voice = voices?.[lang] || FALLBACK_VOICES[lang] || FALLBACK_VOICES.ar;
  const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts');

  // Behind an HTTP(S) proxy (some dev/CI networks) the WebSocket needs a
  // proxy agent; on Vercel there is no proxy env and this is skipped.
  const proxy = process.env.https_proxy || process.env.HTTPS_PROXY;
  let agent;
  if (proxy) {
    try {
      const { HttpsProxyAgent } = await import('https-proxy-agent');
      agent = new HttpsProxyAgent(proxy);
    } catch {
      agent = undefined;
    }
  }

  const tts = new MsEdgeTTS({
    agent,
    connectionTimeoutMs: timeoutMs,
    synthesisTimeoutMs: timeoutMs,
  });
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(escapeXml(text), { rate: speed });
    const chunks = [];
    for await (const chunk of audioStream) chunks.push(chunk);
    const audio = Buffer.concat(chunks);
    if (!audio.length) throw new Error('fallback_tts_empty');
    return audio;
  } finally {
    try {
      tts.close();
    } catch {
      /* already closed */
    }
  }
}
