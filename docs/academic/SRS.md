# Software Requirements Specification (SRS) — Bobby Smart Kids

## Functional requirements

| ID | Requirement | Verification |
|---|---|---|
| FR-01 | Parent registers/logs in with email+password; passwords bcrypt-hashed; lockout after repeated failures | e2e: register/login; lockout logic in AuthService |
| FR-02 | Refresh tokens rotate and are stored hashed; logout revokes | e2e auth flow; RefreshToken rows hashed |
| FR-03 | Parent creates/manages child profiles (DOB→age, language, levels, interests, daily limit) | e2e child create; parent dashboard UI |
| FR-04 | Child profile selection issues a child-scoped token bound to one child | e2e select; child-to-child 404 test |
| FR-05 | Children browse/search/filter stories & books by age, level, language, category | API content endpoints; web/mobile lists |
| FR-06 | Reading progress persists; favorites toggle | e2e progress+XP award |
| FR-07 | Quizzes: server-scored multiple-choice with explanations and history | e2e submit; answers withheld pre-submit |
| FR-08 | Three playable games (memory, word-builder, math) with server-validated results | e2e math session; web/mobile game screens |
| FR-09 | Rewards: XP, levels, achievements — server-authoritative, idempotent | RewardsService; unique ledger constraint |
| FR-10 | Bobby AI chat (age-aware, Arabic/English) through server-side provider | e2e chat (mock flagged); live-provider smoke procedure |
| FR-11 | AI story generation (schema-validated, saved DRAFT) + quiz generation (validated, playable) | AiService validation; unit tests for mock JSON schemas |
| FR-12 | Book recommendations from the real catalog with reasons | `/ai/recommendations` deterministic matching |
| FR-13 | Moderation: PII/danger/injection/inappropriate input+output handling, hash-only event logs | unit tests + e2e PII test; admin moderation log |
| FR-14 | Per-child daily AI quota with HTTP 429 beyond limit | AiService.enforceQuota |
| FR-15 | Parent dashboard aggregates real activity (reading, quizzes, games, topics, 7-day activity) | `/dashboard/parent/:childId` |
| FR-16 | Admin manages users/content/settings; views moderation, AI usage, audit logs | `/admin/*` (ADMIN guard) |
| FR-17 | Arabic RTL default + English LTR across web/mobile | i18n dictionaries; `dir` switching |
| FR-18 | Health endpoint reports DB + AI provider mode | `GET /health` |

## Non-functional requirements

- **Security:** JWT access/refresh with rotation, RBAC + ownership checks, DTO validation,
  Helmet, CORS allowlist, secrets via env only (see `docs/SECURITY.md`).
- **Safety:** no public/social surface; moderation in the AI path; hash-only moderation logs.
- **Reliability:** transactions for multi-write operations; idempotent XP awards; container
  health-gated startup (migrations run after Postgres is ready).
- **Maintainability:** modular monolith by feature; shared contract types in `packages/`.
- **Usability:** large touch targets, consistent design tokens from the original prototype,
  loading/empty/error/success states on every screen.

## Assumptions & constraints

- Children are supervised by a parent account holder at all times (no child self-signup).
- One parent account may own multiple child profiles; isolation is enforced per child.
- The live AI provider requires an operator-supplied API key; without one, the labelled
  mock-dev provider is used and clearly flagged (never presented as live).
- Graduation-project timeline: web is the richest client; mobile covers the core journeys.

## Acceptance criteria

The Definition of Done in the project brief (audit → runnable web/mobile/API/DB → auth +
RBAC + isolation tested → content/quizzes/games/rewards/AI/moderation functional → dashboards
on real data → RTL/LTR → tests pass → Docker build/up → Swagger → README → no secrets) is
tracked milestone-by-milestone in `docs/IMPLEMENTATION_STATUS.md` with executed evidence.
