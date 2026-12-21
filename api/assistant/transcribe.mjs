/** Vercel entry for POST /api/assistant/transcribe (explicit route; nested catch-all is not matched by plain Vercel functions). */
import { createHandler } from '../../server/server.mjs';

export const config = {
  maxDuration: 60,
  api: { bodyParser: false },
};

const handler = createHandler({ serveStaticFiles: false });

export default handler;
