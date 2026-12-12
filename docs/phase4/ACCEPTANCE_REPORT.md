# Phase 4 Acceptance Report — Bobby Smart Kids (Real-World Deployment & Acceptance Testing)

Date: 2026-12-08 · Verdict: **CONDITIONAL — core system accepted locally; live-AI, device, and independent-pentest acceptance BLOCKED by environment** (details below, no fabricated passes).

## 1) Live AI — BLOCKED (provider instability, not code)
- Credential found in environment: NVIDIA integrate endpoint (`https://integrate.api.nvidia.com/v1`) with `nvapi-…` key (also present as `OPENAI_API_KEY` in the bench shell). The catalog lists only 32 models; most chat entries are safety/embedding models.
- Direct provider probes (measured):
  - `z-ai/glm-5.3-flash`: read timeouts at 60–120 s (multiple attempts).
  - `google/gemma-3-4b-it` / `google/gemma-3-12b-it`: HTTP 404 (function not found for this account).
  - `meta/llama-3.1-8b-instruct`, `meta/llama-3.3-70b-instruct`: HTTP 410 Gone (end-of-life 2026-08-26).
  - `mistralai/mistral-large-4-1t-a52b`: one HTTP 200 in 27.2 s but `content:null` with `finish_reason:length` (reasoning tokens consumed the budget); a follow-up with larger budget timed out at 90 s.
- Conclusion: **no successful live chat completion with visible child-facing content was obtained**. The app integration (adapter, timeouts, buffered moderation, quotas) remains verified via the labelled mock provider. **Do not claim live AI.** To unblock: provision a working OpenAI-compatible key/model with proven `/chat/completions` content, set `AI_PROVIDER=openai`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, restart the API, confirm `ai.isMock:false` on the detailed health view, then re-run one chat + one stream smoke and record usage.

## 2) Five-mode AI chat (all modes) — implemented, mock-verified
Modes: companion, storyteller, reading-teacher, learning-assistant, quiz-master (system prompts in `ai-agents.ts`; web mode chips; streaming consumed in-browser). Unit tests cover agent prompts + mock streaming (14/14). Live per-mode verification is blocked by (1).

## 3) All games via UI — implemented, API-verified; browser-play BLOCKED (partial)
11 games implemented (memory, word-builder, spelling, math, alphabet, shapes, animals, vocabulary, word-matching, puzzle, reading challenge) with server-held answers and validated completion (incl. memory flip-sequence validation). API e2e covers math + alphabet end-to-end (20/20 suite). Playwright covers landing/login/guard/dashboard smoke (4/4) but **does not play every game in-browser** — full UI game tours remain future work; server-side scoring is the authoritative path and is tested.

## 4) Android on a real device / Push — BLOCKED
`adb devices` shows **no attached device**; no emulator was booted for a device pass. Mobile verified by type-check + Metro bundle (1.71 MB) and code review (SecureStore, refresh-on-401, timeouts, server logout). Push registration implemented (`registerPushTokenWithToken`) but requires a dev build + EAS project + physical device to validate delivery. **Not claimed as tested.**

## 5) Load testing (measured on this bench, localhost Compose stack)
Method: `scripts/load-test.mjs` — authenticated read mix (stories/books/quizzes/games/health), cookie-session replay, 10 s per level.

| Concurrent users | Throughput | p50 | p95 | p99 | Max | Errors |
|---|---|---|---|---|---|---|
| 10 | 1,264.7 rps | 8.1 ms | 12.4 ms | 15.8 ms | — | 0% (12,647 req, all 200) |
| 50 | 1,345.8 rps | 36.6 ms | 43.4 ms | 51.1 ms | — | 0% (13,458 req, all 200) |
| 100 | 1,360.3 rps | 72.3 ms | 82.6 ms | 91.0 ms | 1,705.5 ms | 0% (13,603 req, all 200) |

- Throughput plateaus ≈1.35k rps on this single-host bench; latency grows linearly with concurrency — CPU-bound single API instance, not DB-bound at these levels.
- SSE: 20 concurrent streams opened successfully during a 20-user level (mock provider; live upstream blocked per §1).
- Postgres: `max_connections=100`; observed backends 14–19 during/after load (Prisma pool default). No exhaustion errors observed at 100 users on this host.
- Redis: healthy; counters/cache exercised via throttling/quota paths; in-memory fallback remains available locally (honestly reported in detailed health).
- Honest limit: these are localhost numbers. Real-world capacity (network, TLS, multi-instance) is unmeasured — do not extrapolate to “thousands of children” from this data.

## 6) Dependency fixes (without breaking compatibility)
- **Mobile:** npm overrides pinned `postcss@8.5.34`, `@xmldom/xmldom@0.9.12`, `image-size@2.3.0` → HIGH `xmldom`/`image-size` and PostCSS findings cleared; Metro export still passes. Remaining: 1 critical (`tar`) + 2 high (`@expo/cli`, `cacache`) — fix requires Expo SDK 58 major (deferred; breaking-change risk). Audit now: 33 moderate / 2 high / 1 critical.
- **Web:** direct `postcss@^8.5.34` + scoped override `next -> postcss@8.5.34` (and Next pinned exact 15.5.29 for override targeting) → **audit clean (0 vulnerabilities)**; production build passes.
- **API:** HIGHs are Prisma 7 tooling transitives (major-upgrade fix). Deferred per compatibility rule; runtime query path unaffected. Scheduled as a dedicated upgrade with full regression.

## 7) Independent penetration test — BLOCKED
No independent pentest was performed (no external tester/report in this environment). Phase 3 internal audit + regression e2e (20/20) is **not** a substitute. Required before public launch with real children.

## 8) Staging vs Production environments — implemented
- `infrastructure/docker/docker-compose.staging.yml` + `.env.staging.example`: **Staging brought up and verified live** (project `bobby-staging`, ports API 14000 / Web 13000 / PG 15432 / Redis 16379 / S3 14566, isolated volumes/networks, health `ok`, web 200) **while the local stack stayed healthy on 4000/3000** — isolation proven.
- `infrastructure/docker/docker-compose.production.yml` + `.env.production.example`: resource limits, healthchecks, Swagger off, demo hints off, AI=openai. **Not deployed** (no server/secrets/TLS here) — configuration validated with `docker compose config` only.

## 9) Disaster recovery — tested
- Backup: `scripts/backup.sh` (0600, gitignored) → restore via `RESTORE_CONFIRM=YES scripts/restore.sh` with row-count verification (users=55, stories=28) + smoke green after restore.
- Service recovery (measured): `docker compose restart api redis` → health `ok` within ~10 s, Redis `PONG`, smoke test passes (28 stories, unauthenticated 401). Staging stack remained unaffected (separate project).

## Acceptance gate
| Criterion | Status |
|---|---|
| Live AI with real key | ❌ BLOCKED (provider instability; no visible-content completion obtained) |
| All games via UI | ⚠️ Server-verified; full in-browser tours not executed |
| Android real device + Push | ❌ BLOCKED (no device attached) |
| Load results p50/p95/p99 + concurrency | ✅ Measured (above) |
| Dependency fixes without breaking builds | ✅ Mobile partial (SDK-major deferred), Web clean, API deferred (Prisma major) |
| Independent pentest | ❌ BLOCKED (not performed; internal audit only) |
| Staging/Production separation | ✅ Staging live-verified; Production config-only |
| Recovery after DB/service disruption | ✅ Restore tested; service restart recovery timed |
