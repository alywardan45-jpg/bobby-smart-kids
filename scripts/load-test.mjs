#!/usr/bin/env node
/**
 * Bobby Smart Kids — measured load test (no external deps).
 *
 * Usage:
 *   node scripts/load-test.mjs --users 10,50,100 --seconds 15 [--base http://localhost:4000] [--with-ai] [--sse]
 *
 * Design: each virtual user logs in once (parent demo account), then loops
 * authenticated reads (stories/books/quizzes/games catalogs). Latencies are
 * recorded per request; results report p50/p95/p99, throughput and errors.
 * Optional --with-ai sends one chat per user per level to measure the AI path
 * (mock provider locally is near-instant; a live provider will dominate).
 * Optional --sse opens concurrent SSE streams and counts completed streams.
 */
import { performance } from 'node:perf_hooks';

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}
const BASE = (arg('--base', 'http://localhost:4000') || '').replace(/\/$/, '');
const LEVELS = String(arg('--users', '10,50')).split(',').map((s) => parseInt(s, 10)).filter((n) => n > 0);
const SECONDS = Math.max(5, parseInt(arg('--seconds', '15'), 10));
const WITH_AI = process.argv.includes('--with-ai');
const WITH_SSE = process.argv.includes('--sse');
const EMAIL = process.env.LOADTEST_PARENT_EMAIL || 'parent@bobby.local';
const PASSWORD = process.env.LOADTEST_PARENT_PASSWORD || 'Parent123!';

function pct(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

let sessionCookie = '';
async function login() {
  const res = await fetch(`${BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-bobby-client': 'web' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  if (!res.ok) throw new Error(`login failed ${res.status}`);
  // Web auth is HttpOnly cookies; capture Set-Cookie and replay it (Node fetch has no jar).
  const setCookies = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : [res.headers.get('set-cookie') || ''];
  sessionCookie = setCookies.map((c) => String(c).split(';')[0]).filter(Boolean).join('; ');
  const body = await res.json().catch(() => ({}));
  return body.accessToken || null;
}

async function timedFetch(url, token, opts = {}) {
  const started = performance.now();
  try {
    const res = await fetch(url, {
      ...opts,
      headers: { 'Content-Type': 'application/json', 'x-bobby-client': 'web', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(sessionCookie ? { Cookie: sessionCookie } : {}), ...(opts.headers || {}) },
      signal: AbortSignal.timeout(30000),
    });
    await res.arrayBuffer().catch(() => {});
    return { ms: performance.now() - started, status: res.status, ok: res.ok };
  } catch (e) {
    return { ms: performance.now() - started, status: 0, ok: false, error: String(e?.message || e) };
  }
}

async function runLevel(users) {
  console.log(`\n=== level: ${users} concurrent users for ${SECONDS}s (base=${BASE}) ===`);
  const token = await login();
  if (!token && sessionCookie) console.log('NOTE: cookie session captured (HttpOnly) — replaying it for authenticated reads.');
  const endpoints = [
    '/api/v1/stories?limit=5',
    '/api/v1/books?limit=5',
    '/api/v1/quizzes?limit=5',
    '/api/v1/games',
    '/api/v1/health',
  ];
  const latencies = [];
  const statuses = new Map();
  let errors = 0;
  let total = 0;
  const deadline = Date.now() + SECONDS * 1000;

  let sseDone = 0;
  let ssePromise = null;
  if (WITH_SSE) {
    ssePromise = (async () => {
      const streams = Array.from({ length: Math.min(users, 50) }, async () => {
        try {
          const res = await fetch(`${BASE}/api/v1/ai/chat/stream`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-bobby-client': 'web', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(sessionCookie ? { Cookie: sessionCookie } : {}) },
            body: JSON.stringify({ childId: process.env.LOADTEST_CHILD_ID || '', message: 'مرحبا', language: 'ar' }),
            signal: AbortSignal.timeout(20000),
          });
          if (res.ok && res.body) { await res.body.cancel().catch(() => {}); sseDone++; }
        } catch { /* counted via absence */ }
      });
      await Promise.allSettled(streams);
    })();
  }

  const workers = Array.from({ length: users }, async (_, ui) => {
    let i = ui;
    while (Date.now() < deadline) {
      const path = endpoints[i % endpoints.length];
      const r = await timedFetch(`${BASE}${path}`, token);
      latencies.push(r.ms);
      statuses.set(r.status, (statuses.get(r.status) || 0) + 1);
      if (!r.ok) errors++;
      total++;
      i++;
    }
  });
  await Promise.all(workers);

  let ai = null;
  if (WITH_AI) {
    const childId = process.env.LOADTEST_CHILD_ID || '';
    if (!childId) { console.log('AI probe skipped: set LOADTEST_CHILD_ID'); }
    else {
      const started = performance.now();
      const r = await timedFetch(`${BASE}/api/v1/ai/chat`, token, {
        method: 'POST',
        body: JSON.stringify({ childId, message: 'ما هي الرياضيات؟', language: 'ar' }),
      });
      ai = { ms: Math.round(r.ms), status: r.status, ok: r.ok, wallMs: Math.round(performance.now() - started) };
    }
  }
  if (ssePromise) await ssePromise;

  latencies.sort((a, b) => a - b);
  const result = {
    users, seconds: SECONDS, totalRequests: total,
    throughputRps: +(total / SECONDS).toFixed(1),
    errors, errorRate: total ? +((errors / total) * 100).toFixed(2) : 0,
    p50ms: +pct(latencies, 50).toFixed(1),
    p95ms: +pct(latencies, 95).toFixed(1),
    p99ms: +pct(latencies, 99).toFixed(1),
    maxMs: +((latencies[latencies.length - 1] || 0)).toFixed(1),
    statuses: Object.fromEntries([...statuses.entries()].sort((a, b) => a[0] - b[0])),
    aiProbe: ai,
    sseStreamsOpened: WITH_SSE ? sseDone : undefined,
  };
  console.log(JSON.stringify(result, null, 2));
  return result;
}

async function main() {
  console.log(`Bobby load test → base=${BASE} levels=[${LEVELS.join(', ')}] duration=${SECONDS}s withAi=${WITH_AI} sse=${WITH_SSE}`);
  const results = [];
  for (const users of LEVELS) results.push(await runLevel(users));
  console.log('\nSUMMARY');
  for (const r of results) {
    console.log(`users=${r.users} rps=${r.throughputRps} p50=${r.p50ms}ms p95=${r.p95ms}ms p99=${r.p99ms}ms errors=${r.errors} (${r.errorRate}%) statuses=${JSON.stringify(r.statuses)}${r.aiProbe ? ` ai=${JSON.stringify(r.aiProbe)}` : ''}${r.sseStreamsOpened !== undefined ? ` sseOpened=${r.sseStreamsOpened}` : ''}`);
  }
}
main().catch((e) => { console.error('load-test failed:', e.message); process.exit(1); });
