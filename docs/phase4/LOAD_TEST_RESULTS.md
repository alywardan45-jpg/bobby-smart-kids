# Load Test Results — Bobby Smart Kids (Phase 4, measured)

Tool: `scripts/load-test.mjs` (repo script; authenticated cookie-session replay; read mix of stories/books/quizzes/games/health).

| Level | Duration | Requests | Throughput | p50 | p95 | p99 | Max | Error rate |
|---|---|---|---|---|---|---|---|---|
| Public health probe (Phase 3) | 30 req | 30 | — | 1.5 ms | 2.9 ms | — | 13.5 ms | 0% |
| 10 users | 10 s | 12,647 | 1,264.7 rps | 8.1 ms | 12.4 ms | 15.8 ms | — | 0% |
| 50 users | 10 s | 13,458 | 1,345.8 rps | 36.6 ms | 43.4 ms | 51.1 ms | — | 0% |
| 100 users | 10 s | 13,603 | 1,360.3 rps | 72.3 ms | 82.6 ms | 91.0 ms | 1,705.5 ms | 0% |
| 20 users + SSE | 8 s | 10,316 | 1,289.5 rps | 14.9 ms | 20.1 ms | 27.2 ms | 50.8 ms | 0% (20/20 SSE streams opened) |

Supporting observations (same bench):
- Postgres `max_connections=100`; observed backends 14–19 — no pool exhaustion at 100 concurrent users.
- Redis healthy throughout; throttling/quota counters exercised. Local API also reports honestly when Redis is absent (memory fallback) — Compose always provides Redis.
- Plateau ≈1.35k rps with linearly rising latency indicates single-instance CPU saturation on this host; horizontal scaling (multiple API replicas behind a load balancer) is the next step, not bigger single boxes.
- Caveats: localhost only, no TLS/network variance, mock AI (live provider latency would dominate chat paths and is currently blocked — see ACCEPTANCE_REPORT §1). These numbers must not be extrapolated to production capacity claims.
