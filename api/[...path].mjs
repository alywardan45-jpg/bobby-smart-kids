/**
 * Vercel serverless entry for the Bobby Smart Kids voice API.
 * Catch-all function: /api/health, /api/tts, /api/assistant/chat,
 * /api/assistant/transcribe — same handler logic as server/server.mjs.
 * The ElevenLabs key comes from Vercel environment variables only.
 */
import { createHandler } from '../server/server.mjs';

// TTS/STT upstream calls can take a while; 60s is the Hobby-plan ceiling.
export const config = {
  maxDuration: 60,
  api: { bodyParser: false },
};

// Module-level singleton: memory cache + rate buckets survive warm invocations.
const handler = createHandler({ serveStaticFiles: false });

export default handler;
