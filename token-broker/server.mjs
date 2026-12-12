import http from 'node:http';

const PORT = Number(process.env.PORT ?? 4001);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY ?? '';
const DEFAULT_MODEL = process.env.GEMINI_LIVE_MODEL ?? 'gemini-3.8-live';
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? '*';

const rateMap = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateMap.get(ip) ?? { count: 0, resetAt: now + 60_000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 60_000;
  }
  entry.count += 1;
  rateMap.set(ip, entry);
  return entry.count <= 20;
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, configured: Boolean(GEMINI_API_KEY), model: DEFAULT_MODEL }));
    return;
  }

  if (req.url === '/api/gemini-ephemeral-token' && req.method === 'POST') {
    const ip = req.socket.remoteAddress ?? 'unknown';
    if (!checkRateLimit(ip)) {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Too many token requests' }));
      return;
    }

    if (!GEMINI_API_KEY) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'GEMINI_API_KEY is not configured on the token broker' }));
      return;
    }

    try {
      const now = Date.now();
      const expireTime = new Date(now + 30 * 60_000).toISOString();
      const newSessionExpireTime = new Date(now + 2 * 60_000).toISOString();

      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1alpha/auth_tokens?key=${encodeURIComponent(GEMINI_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uses: 1,
            expireTime,
            newSessionExpireTime,
          }),
        },
      );

      if (!upstream.ok) {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: `Upstream Gemini auth_tokens error (${upstream.status})` }));
        return;
      }

      const data = await upstream.json();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          token: data.name,
          expireTime,
          model: DEFAULT_MODEL,
        }),
      );
    } catch {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to create ephemeral token' }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`Bobby Ephemeral Token Broker listening on http://127.0.0.1:${PORT}`);
});
