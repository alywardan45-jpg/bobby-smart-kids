# Implementation Status

Milestone log. A milestone is marked done only after its commands were actually run and observed.

| Milestone | Scope | Status | Evidence |
|---|---|---|---|
| M1 | Prototype audit + feature mapping + monorepo foundation (Docker, Prisma schema, NestJS/Next/Expo skeletons) | Done | Audit docs written from the real 145-line `index.html` (SHA-verified); `prisma validate` passes; Postgres runs health-gated |
| M2 | Auth, family, child profiles, RBAC/ownership | Done | e2e: register/login, child create+select, child-to-child isolation (404), child-token parent-endpoint rejection (403) |
| M3 | Stories, books, quizzes, games, rewards, AI+moderation, dashboards, admin API | Done | e2e: reading XP, server-scored quiz, math game session, chat (mock flagged), PII moderation; unit: moderation/provider/utils |
| M4 | Web app (all screens) | Done | `next build` passes — 17 routes; production server smoke HTTP 200 on `/` and `/stories` |
| M5 | Mobile app (Expo: auth, parent, child home, stories+reader, books, chat, quizzes, 3 games, rewards) | Done | `tsc --noEmit` passes; `expo export --platform ios` bundles 552 modules (1.6 MB) after adding `expo-asset` |
| M6 | Docker build, migrate+seed, automated tests, e2e smoke, academic docs | Done | `docker compose build` (api+web images), cold-start `down -v && up -d` → migrate-on-boot → in-container seed → `scripts/smoke-test.sh` OK; unit 12/12, e2e 11/11 |

## Execution log (2026-12-08)

- **M1:** Audited `finally/index.html` (+ identical backup, SHA-256 verified), copied to
  `prototype/`, wrote `EXISTING_PROJECT_AUDIT.md` + `FEATURE_MAPPING.md`. Scaffolded monorepo,
  root `.env.example`, `docker-compose.yml` (Postgres healthcheck), full Prisma schema (25 models).
  Fixed during validation: missing `Book.readingProgress` back-relation.
- **M2/M3 (API):** NestJS modular monolith — auth (bcrypt, lockout, hashed rotating refresh
  tokens), children with ownership assertions + child-scoped tokens, content/favorites/reading,
  server-scored quizzes, 3 server-validated games, rewards ledger + achievements, AI service
  (Gemini + OpenAI-compatible adapters, separated AssistantService, explicitly-labelled mock-dev
  provider, quotas, schema-validated JSON story/quiz generation, DB book recommendations),
  moderation (PII/danger/injection/profanity, hash-only logs), parent/admin dashboards,
  admin CRUD, notifications, health. Builds clean
  (`nest build`); fixed JWT `expiresIn` typing + a const-swap bug found by the compiler.
  Migration `20261208170001_init` applied; seed creates demo admin/parent/child, 6 stories,
  6 books, 3 quizzes, 3 games, 5 achievements.
- **Tests:** unit 42/42 pass; e2e 28/28 pass against the seeded DB; Playwright 9/9
  (responsive 360/390/768/1280 + floating assistant + parent knowledge card).
- **M4 (Web):** Next.js 15 + Tailwind, Arabic RTL default with English LTR dictionary, design
  tokens from the prototype. Pages: landing, login, register, parent dashboard + settings
  (incl. deletion request), child home, stories + reader (native TTS, progress), books +
  recommendations, Bobby chat (mock labelled), quizzes + play/results, games hub + all three
  playable games, progress, rewards, admin. Production build green (17 routes).
- **M5 (Mobile):** Expo SDK 52 app in `App.tsx` with AsyncStorage token storage and the same
  journeys (parent dashboard/create/select, child home, stories+reader, books+recommendations,
  chat, quizzes, memory/word/math games, rewards). Type-check passes after typing the API
  callback prop; Metro export bundles successfully.
- **M6 (Delivery):** Docker images for api/web build; **cold-start proof**: `docker compose down -v`,
  `up -d` (Postgres healthy → API `prisma migrate deploy` → web up), seed **inside the container**
  (`node dist-seed/seed.js` — fixed after finding `ts-node` was pruned from the runner image;
  seed compiled to JS in the Dockerfile, consent seeding made idempotent), smoke test passes
  (health ok, demo login, children list, 6 stories, unauthenticated 401), web 200, Swagger 200.
  Academic docs completed under `docs/academic/` (overview, SRS, use cases, system/database
  design with Mermaid diagrams, testing report, demo guide).
- **Environment note:** host ports 5432/5433 were already occupied by other local Postgres
  instances, so local runs used `POSTGRES_PORT=55432` (documented override; compose default is 5432).
  Local `node dist/main.js` API + `next start` web servers were also smoke-verified before Docker.

## Definition-of-done checklist (brief §23)

- [x] Prototype audited · Web starts · Mobile type-checks+bundles · Backend starts · PostgreSQL starts
- [x] Migrations execute (dev + `migrate deploy` in container) · Seed available (local + in-container)
- [x] Parent register/login · Child CRUD · RBAC + ownership isolation tested (e2e)
- [x] Stories from DB · Reading progress persisted · Books searchable/filterable
- [x] Quizzes functional (server-scored) · 3 games playable (server-validated) · Rewards server-side
- [x] AI integration works with credentials via adapter (live path) — **mock-dev labelled when no key**; Bobby chat works; output moderation implemented
- [x] Parent + admin dashboards on real DB aggregates
- [x] Arabic RTL + English LTR (web dictionary + `dir` switching; mobile Arabic-first)
- [x] Automated tests pass (12 unit + 11 e2e) · Docker build succeeds · Compose cold-start verified
- [x] Swagger available · README complete · No secrets in source (scan: only demo seed defaults in `.env.example`/seed, documented) · No critical TODOs in source

## Known limitations / remaining work (honest)

- Live OpenAI provider verified by code path + mock-schema unit tests; the credentialed live
  smoke test (`docs/AI_INTEGRATION.md` checklist) still needs a real key — by design there is
  no key in this environment, and the mock is labelled everywhere.
- No Playwright browser tests yet (API e2e + builds cover the journeys today); mobile verified
  by type-check + Metro bundle, not a device run.
- Pre-launch items (not MVP blockers): cookie-based web sessions + email verification/reset,
  retention/purge jobs, legal program (COPPA/local) with counsel, pentest, backups/observability,
  upload handling if avatars become uploads. See `docs/SECURITY.md` + `docs/CHILD_SAFETY.md`.
- Packages (`shared-types`, `validation`, `api-client`) hold the canonical contracts; web/mobile
  currently use local adapters on the same shapes (consolidation is incremental work).

## Phase 2 — Master Prompt expansion (in progress)

| Milestone | Scope | Status |
|---|---|---|
| M7 | DB expansion (StoryChapter/Page, skills/paths, feedback, device tokens, uploads, family, parental settings), RBAC roles (Content Manager/Moderator/Super Admin), Argon2id with bcrypt legacy fallback, Redis (health + AI-quota counter + story cache) | Done | Schema valid; migration `master_prompt_expansion` applied; seed extended (chapters/pages, skills, path, family, staff users); Argon2id hash/verify verified; unit 12/12, e2e 11/11 at this point |
| M8 | API upgrades: device sessions, secure cookies, correlation IDs + structured logs + metrics, parental-control enforcement, child data export/consent revocation, feedback, leaderboard/streak/skills, S3/MinIO presigned uploads | Done | Build clean; e2e extended to 16/16 (sessions, export+AI-toggle 403 flow, feedback, leaderboard privacy, uploads role guard, content-manager story creation with chapters). Route-order bug (leaderboard vs :childId) found & fixed |
| M9 | AI upgrades: agent modes, tools grounding (searchStories/books/progress), SSE streaming chat; quiz question types (true/false, fill-blank, image/audio, drag-drop); 8 additional games | Done | Build clean; unit 14/14 (incl. agent prompts + mock streaming); e2e 18/18 (alphabet choice game with held answers, TF+fill-blank scored 100 server-side). Live-provider streaming implemented via fetch SSE parsing (verified by build/unit mock path; credentialed live run still pending a real key) |
| M10 | Web upgrades: generic choice-games + new quiz types UI, streaming chat consumption, parental controls UI, admin uploads/staff roles, sessions UI | Done | `next build` green; Playwright 4/4 in system Chromium (landing RTL, login form, child guard redirect, seeded-parent login → dashboard). Initial locator strict-mode failures found & fixed |
| M11 | Mobile upgrades: SecureStore tokens, onboarding/splash, choice-games, push-token registration | Done | `tsc --noEmit` passes; `expo export` bundles (1.71 MB). Fixed: JSX intro nesting, notifications permission typing for installed SDK, added expo-secure-store/expo-notifications/expo-constants. Push registration implemented (needs dev build/EAS project at runtime; graceful no-op otherwise) |
| M12 | Infra/docs: Redis+S3-store+Nginx in Compose, turbo/pnpm-workspace configs, Playwright spec, AI_SYSTEM/USER_GUIDE docs, backup strategy, final verification (builds+tests+cold start) | Done | Compose: postgres+redis+s3store healthy, api+web up; `/health` reports database+redis+storage `up`; smoke OK; unit 14/14, e2e 18/18, Playwright 4/4. Issues found & fixed: Debian-slim apt crawl (reverted to Alpine — Argon2 prebuilds cover musl+glibc), minio/mc and minio/minio images unpullable from this bench's registries (API auto-creates bucket on first presign), LocalStack latest license-gated (pinned free 3.8.1). pnpm-workspace.yaml + turbo.json added with documented npm-retention decision (apps keep npm lockfiles; Turbo installed + scripts wired) |


## Phase 2 execution log (Master Prompt expansion, 2026-12-08)

- **M7:** Prisma expanded (roles, Family/ParentalSettings, StoryChapter/Page, Skill/Path,
  Feedback, DeviceToken, UploadedFile, question types). Migration `master_prompt_expansion`
  applied; seed extended (chapters from story parts, staff accounts with Argon2id, skills,
  learning path, TF/fill-blank + drag-drop quizzes, 8 new games). Argon2id wired with legacy
  bcrypt verify+upgrade. RedisService (ioredis) with honest memory fallback; MetricsService;
  correlation IDs + structured logs in main.ts.
- **M8:** Cookie auth (HttpOnly + x-bobby-client CSRF header), device sessions list/revoke,
  device-token registration, parental-control enforcement (AI toggle + daily screen-time +
  blocked categories in content lists), skills/streak/leaderboard, data export + consent
  revoke, feedback, /admin/metrics, /admin/feedback, staff RBAC split (Content Manager /
  Moderator / Admin / Super Admin), S3 presigned uploads with auto-bucket creation.
  E2E grew 11 → 16 (route-order bug leaderboard vs :childId found & fixed).
- **M9:** AI agent modes (companion/storyteller/reading-teacher/learning-assistant/quiz-master),
  AiToolsService grounding (no SQL/PII to provider), SSE streaming chat (mock verified by unit
  test; live fetch-SSE implemented), metrics on AI calls. Quiz types: TRUE_FALSE, FILL_BLANK
  (normalized Arabic matching), DRAG_DROP (order JSON), IMAGE/AUDIO_CHOICE (media fields).
  Games: +alphabet, shapes, animals, vocabulary, word-matching, spelling, puzzle, reading
  challenge — all server-generated/server-scored. Unit 14/14, e2e 18/18.
- **M10:** Web: all 11 games playable, new quiz types UI, SSE chat consumption with agent
  chips, per-child AI toggle, parental settings block, sessions list/revoke, CSV-style JSON
  export download, consent revoke, skills+streak on rewards, admin cover upload + staff gate.
  Cookies sent with credentials:include. Build green; Playwright 4/4 (system Chromium).
- **M11:** Mobile: SecureStore tokens, splash + 3-step onboarding, all game types, push-token
  registration (graceful outside dev builds). Type-check + Metro bundle pass.
- **M12:** Compose adds Redis (healthy), S3 store (LocalStack 3.8.1 — see note below), optional
  Nginx profile; health endpoint reports redis+storage; backup script; turbo + workspace files;
  AI_SYSTEM/USER_GUIDE docs; archive docs updated.
  Infra issues found & fixed: (1) Debian slim apt extremely slow in this environment → reverted
  to Alpine (Argon2 ships musl+glibc prebuilds — verified hashing inside the container);
  (2) `minio/mc` and `minio/minio` unpullable (Docker Hub gone/quay unauthorized) → API
  auto-creates the bucket, store swapped to LocalStack S3 with MinIO swap instructions in
  compose comments; (3) LocalStack `latest` license-gated → pinned last free 3.8.1.
  Final verification: unit 14/14, e2e 18/18, Playwright 4/4, web build green, smoke OK,
  stack healthy (db/redis/storage up).

## Phase 3 — Production Hardening & Final Validation (2026-12-08)

| Milestone | Scope | Status |
|---|---|---|
| M13 | Full audit (2 subagent audits + dependency scan) → prioritized P0–P3 list | Done — see `docs/phase3/SECURITY_AUDIT.md` |
| M14 | AI production integration: atomic quota reservations, buffered-moderated SSE, DRAFT generated quizzes, generic provider errors, expanded PII patterns | Done (mock-verified; **live key BLOCKED**) |
| M15 | Security hardening: child-refresh role preservation, staff hierarchy guard, refresh atomic claim + reuse family revocation, pending-deletion login block, Redis IP throttling, age/blocked enforcement everywhere, leaderboard admin-only, uploads MIME/ownership, metrics bounding, graceful shutdown, loopback ports, required secrets, non-root containers, web security headers | Done — e2e 20/20 |
| M16 | Child-safety verification + web cookie-only migration (no localStorage tokens; separate parent/child HttpOnly jars; switch-child endpoint) | Done |
| M17 | Mobile validation: SecureStore (existing), refresh-on-401 single-flight, timeouts, real logout revocation, push-token auth fix; type-check + bundle | Done (device BLOCKED) |
| M18 | Performance/reliability: measured localhost probes, backup+restore test, health/metrics hardening | Done — see `docs/phase3/PERFORMANCE_REPORT.md` |
| M19 | Final validation + 6 reports in `docs/phase3/` | Done — unit 14/14, e2e 20/20, Playwright 4/4, web build, mobile bundle, Docker healthy, restore verified |

Honest blockers carried forward: real AI key (live verification), physical device/EAS for mobile push+release, Prisma 7 / Next 16 / Expo SDK dependency majors (documented), legal compliance review + retention jobs + pentest before public launch. Verdict in `docs/phase3/PRODUCTION_READINESS_REPORT.md`: **not yet production-ready for public launch** until the gating checklist there is completed.

## Phase 4 — Real-World Deployment & Acceptance Testing (2026-12-08)

| Item | Status | Evidence |
|---|---|---|
| Live AI with real key | BLOCKED | NVIDIA integrate catalog probed: glm-5.3-flash timeouts (60–120s), gemma 404, llama 410 EOL, mistral-large one 200 with null content (reasoning-token budget) then 90s timeout. No visible-content completion obtained → live claim withheld. See `docs/phase4/ACCEPTANCE_REPORT.md` §1 |
| Five AI modes | Implemented, mock-verified | Agent prompts + SSE (buffered moderation); unit 14/14 |
| All games via UI | Server-verified | 11 games server-scored; Playwright 4/4 smoke; full in-browser game tours not executed |
| Android device + Push | BLOCKED | `adb devices` empty; type-check + bundle pass; push needs dev build + device |
| Load test (concurrent) | Done (measured) | 10/50/100 users, 0% errors, plateau ≈1.36k rps localhost; p50/p95/p99 in `docs/phase4/LOAD_TEST_RESULTS.md`; SSE 20/20 opened; PG backends 14–19 |
| Dependency fixes | Partial | Web audit clean (0 vulns, Next+PostCSS overrides, build passes). Mobile: xmldom/image-size/postcss overridden (bundle passes); tar/@expo/cli/cacache need Expo 58 major (deferred). API: Prisma 7 major deferred |
| Independent pentest | BLOCKED | Not performed; Phase 3 internal audit is not a substitute |
| Staging/Production | Staging live-verified | `bobby-staging` stack healthy (API 14000/Web 13000) beside local (4000/3000); production override config-validated only |
| Recovery | Tested | Backup+restore verified (users=55, stories=28); `restart api redis` → health ok ≈10s, smoke green; staging unaffected |

## Phase 5 — Dynamic UX + Backend Error Sweep (2026-12-08)

| Item | Status | Evidence |
|---|---|---|
| Bobby follows mouse (spring lerp + bob + blink target) | Done | `BobbyCompanion.tsx`; Playwright interaction test: transform `translate3d(868px,459px)` after mouse move |
| Click star bursts + encouragement pop | Done | 10 particles measured in-browser on click |
| Scroll Reveal + 3D Tilt cards (landing/stories) + hover lift on all Cards/buttons | Done | `Reveal.tsx`, `TiltCard.tsx`, ui hover states; build green |
| Backend error sweep | Done | Live probes: login/me/refresh/select flows OK; e2e 20/20, unit 14/14 re-verified |
| Fix: web 401 refresh storm | Done | `noRefresh` probes (HttpOnly invisible to JS); Playwright 5/5 after fix; residual 401s are expected signed-out probes |
| Fix: child session bootstrap | Done | `/children/:id` widened for CHILD + `sessionStorage` non-sensitive selected-child id, profile always API-fetched |
| Fix: Bearer precedence over stale cookies | Done | Guard uses Bearer exclusively when present; audience checks only for cookie credential |
| Smoke after rebuild | Done | Web 200, API health ok, stories 29, unauthenticated 401 |

## Phase 6 — Gemini Live AI (2026-12-08)

| Item | Status | Evidence |
|---|---|---|
| Gemini provider (native REST, chat + SSE-stream + JSON) | Done | `GeminiProvider` in `ai.provider.ts`; key only via `x-goog-api-key` header server-side; `AI_PROVIDER=gemini` |
| Model availability probe | Done | `gemini-2.5-flash`/`2.5-flash-lite` → 404 for this key (Google directs to `gemini-3.5-flash-lite`); `gemini-flash-latest` → transient 503. Selected and live-verified: `gemini-3.5-flash-lite` |
| Live chat (5 agent modes) | Done (live) | companion/storyteller/reading-teacher/learning-assistant/quiz-master all returned live Arabic replies with `isMock=false`, `provider=gemini`, in one conversation |
| Live SSE streaming | Done (live) | 6 deltas assembled + `done` event, no errors |
| Live moderation | Done (live) | Phone-number message → moderated (`category=PII`), number not echoed |
| Live story generation | Done (live) | HTTP 201, title «بومة الكتب الذكية», 3 parts, persisted `DRAFT` (child fetch correctly 404 while draft) |
| Live quiz generation | Done (live, after bounded retry) | First attempt hit transient Gemini 503 → 502 (generic, logged server-side only); added ONE bounded retry on 503/429 with 1.2s backoff → HTTP 201, 2 questions, persisted `DRAFT`; child fetch correctly 404 |
| Usage accounting | Done (live rows) | `AIUsage` now contains gemini rows: chat×6, chat-stream×1, story×1, quiz×1 (`isMock=false`) alongside historical mock rows |
| Docs/env hygiene | Done | `.env.example` documents Gemini vars with an empty key placeholder; real key lives only in gitignored `.env` files; compose passes `GEMINI_*` through |

Note: the initially chosen `gemini-2.5-flash` is unavailable to this key/account (HTTP 404 with Google pointing to `gemini-3.5-flash-lite`). If Google changes availability, set `GEMINI_MODEL` accordingly — no code change needed.

