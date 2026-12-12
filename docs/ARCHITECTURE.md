# Architecture

## Style: modular monolith

One NestJS application (`apps/api`) organized by feature module, one PostgreSQL database,
one Next.js web app, one Expo mobile app. No microservices — the MVP surface is small enough
that a modular monolith gives the fastest safe path to end-to-end features, with clear module
boundaries for later extraction.

```
┌─────────────┐        ┌──────────────────────── NestJS API (:4000/api/v1) ─────────────────────────┐
│ Next.js Web │──HTTPS─▶│ auth · children · content · quizzes · games · ai · dashboard · admin     │
│ (apps/web)  │  JWT    │ guards: JwtAuthGuard + RolesGuard (global)                               │
└─────────────┘         │ services hold business logic; controllers are thin                        │
┌─────────────┐         │ PrismaService ──▶ PostgreSQL 16 (health-gated in Compose)                 │
│ Expo Mobile │────────▶│ AI service ──▶ OpenAI-compatible provider | labelled mock-dev provider    │
└─────────────┘         └───────────────────────────────────────────────────────────────────────────┘
```

## Modules (apps/api/src)

| Module | Responsibility |
|---|---|
| `auth` | Parent registration/login, bcrypt hashing, lockout, JWT access + hashed rotating refresh tokens, logout/revocation, `/auth/me` |
| `children` | Child profiles CRUD (parent-owned), age derivation, child-scoped token issuance on profile selection, ownership assertions |
| `users` | Parent profile/settings, data-deletion request, notifications |
| `content` | Stories/books lists+details (age/language/category/search filters), favorites, reading progress + history |
| `quizzes` | Quiz catalog, playable fetch (answers withheld), server-scored submit, history |
| `games` | Session start/complete for memory-match, word-builder, math-challenge; server-held challenges |
| `ai` | Provider adapter (`ai.provider.ts`), chat, story generation, book recommendations, quiz generation, quotas |
| `moderation` | Global service: input/output checks (PII, danger, injection, inappropriate), hash-only event logging |
| `rewards` | Global service: server-authoritative XP ledger (idempotent), levels, achievements + parent notifications |
| `dashboard` | Parent overview aggregations, admin overview |
| `admin` | ADMIN-only: users, content CRUD, moderation log, AI usage, audit logs, system settings |
| `health` | Public liveness/readiness (DB ping + AI provider mode) |
| `prisma`, `common` | PrismaService; JWT guards/decorators, pagination, age/level utils |

## Key design decisions

- **Child identity is a scoped token, not a child password.** A parent authenticates, then
  selects a child profile; the API issues a short-lived JWT with `role: CHILD` and `childId`.
  Every child endpoint re-checks that claim (or parent ownership) in `ChildrenService.assertChildAccess`.
- **Server-authoritative scoring.** Quiz correct answers, math answers, word solutions, and
  memory pair counts are generated/held server-side; clients submit only their selections.
  XP is granted only inside `RewardsService.awardXp`, transactionally, with a unique
  `(childId, sourceType, sourceId)` constraint preventing double claims.
- **Redis layer.** `RedisService` (ioredis) backs health reporting and caches; when `REDIS_URL` is unset or Redis is down it falls back to in-process memory and reports `redis: memory-fallback` honestly in `/health` — never silently. Compose ships a health-gated Redis service.
- **Object storage.** `UploadsService` presigns S3/MinIO PUT/GET URLs (image/audio/video/PDF, ≤10 MB); files land in the bucket, metadata in `UploadedFile`. Web admin can upload story covers; the API never proxies file bytes.
- **AI behind an adapter.** Business logic depends on the `AiProvider` interface. The live
  provider talks to any OpenAI-compatible `/chat/completions` endpoint with timeouts; the
  mock-dev provider is used only when `AI_PROVIDER=mock` or no key is set, and is flagged
  `isMock` end-to-end (API response → DB rows → UI label).
- **Moderation in the request path, not as an afterthought.** User text is screened before
  the model call (PII/danger/injection/profanity → safe canned reply, no model call);
  model output is re-screened before reaching the child.
- **Web and mobile share contracts, not code.** Both implement the same journeys against the
  same API (see `packages/shared-types` for the canonical shapes). Web is the richest client;
  mobile implements auth, parent/child home, stories+reader, books, chat, quizzes, all three
  games, and rewards.

## Cross-cutting

- Global `ValidationPipe` (whitelist + transform) with class-validator DTOs on every endpoint.
- Global JWT auth guard (public routes opt out explicitly) + role guard; ownership checks in services.
- Helmet headers, CORS allowlist from env, Prisma parameterized queries (no string SQL).
- Swagger at `/api/docs` (Bearer security scheme).
- AuditLog rows for registration, admin content/user changes, settings, deletion requests.
- **Observability:** correlation IDs (`x-request-id` in/out + structured JSON request logs without bodies/secrets) and an in-process `MetricsService` (request/error/AI-call counters, top routes) exposed to admins at `GET /admin/metrics`. Health reports database, redis (`up`/`memory-fallback`), storage (`up`/`down`/`not-configured`), and AI mode.
- **Web cookies (additive):** login/register/refresh also set HttpOnly `bobby_access`/`bobby_refresh` cookies; the guard accepts cookie auth for the web and requires the `x-bobby-client` custom header on cookie-authenticated mutations (CSRF defense). Bearer tokens remain the mobile path. Both coexist during migration.
- **Passwords:** Argon2id for new hashes; legacy bcrypt hashes verify once and are transparently upgraded on login.

## Future extraction points

If scale demands it, `ai` (provider calls, quota enforcement) and `moderation` are the natural
first extractions; the games/quizzes scoring services are stateless apart from the DB.
