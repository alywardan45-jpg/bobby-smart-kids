# Performance & Reliability Report — Bobby Smart Kids (Phase 3)

All numbers below were measured on this development bench (localhost, Docker Compose stack) during Phase 3 — no load generator farm, no invented benchmarks.

## Measured (actual)
| Probe | Method | Result |
|---|---|---|
| Public health latency | 30 sequential GETs on the running API | p50 1.5 ms, p95 2.9 ms, max 13.5 ms, 0 errors |
| Swagger docs latency | 10 GETs `/api/docs` | p50 0.7 ms, p95 1.3 ms, 0 errors |
| Web landing | 1 timed GET `/` | HTTP 200 in 33.6 ms |
| Container memory (idle) | `docker stats` snapshot | api 56 MiB, web 69 MiB, postgres 25 MiB, redis 10.5 MiB, s3store 88 MiB |

## Reliability mechanisms verified
- Graceful shutdown hooks enabled (`SIGTERM`/`SIGINT` → Nest lifecycle → Prisma/Redis disconnect).
- Health endpoints: public minimal liveness; detailed DB/Redis/storage/AI-mode for staff/internal token callers.
- DB/Redis/S3 health-gated startup in Compose; API falls back to in-memory Redis mode honestly reported when Redis is unreachable locally.
- SSE: buffered-moderated streaming with provider timeouts; client disconnect terminates the generator (no orphan provider spend beyond the aborted chunk window).
- Structured JSON request logs with correlation IDs + bounded metrics (route templates normalised, capped at 200 keys).
- Backup/restore: `pg_dump|gzip` (0600, atomic rename) and tested restore with row-count verification (users=55, stories=28 post-restore; smoke test green afterwards).

## Not measured / not claimed
- No sustained load, concurrency, soak, or SSE fan-out testing was performed; throughput/latency under concurrent children is **unknown**.
- No DB query profiling under production-like data volumes; indexes exist on hot paths (ownership, status+language, createdAt feeds) but N+1 behaviour at scale is unverified.
- Redis behaviour verified for single-instance counters/cache + fallback; multi-instance atomicity (quota) relies on the in-process lock + DB reservation (see SECURITY_AUDIT).
- Background jobs: none required by current feature set (no BullMQ); noted as future need if async media/report generation is added.
