# Bobby Smart Kids Ecosystem 🦉

Arabic-first (RTL) with English (LTR) support AI educational platform for children ages 2–14,
built as a production-minded graduation-project MVP: **NestJS + PostgreSQL/Prisma API**,
**Next.js web app**, and **React Native (Expo) mobile app** sharing one backend.

The product grew out of a single-file Arabic prototype (`prototype/index.html` — see
`docs/EXISTING_PROJECT_AUDIT.md`). Its identity is preserved: Bobby the owl, warm cream/orange/
purple palette, and the story → quiz → book → chat learning loop, rebuilt on real auth,
database persistence, server-scored quizzes/games, rewards, and a server-side AI service.

## Quick start (Docker)

Prereqs: Docker + Docker Compose v2, Node ≥ 20 (for local dev / mobile).

```bash
cp .env.example .env        # adjust secrets; defaults work for local evaluation
docker compose up --build -d
```

- Web: http://localhost:3000
- API: http://localhost:4000/api/v1
- Swagger: http://localhost:4000/api/docs
- Health: http://localhost:4000/api/v1/health

The API container runs `prisma migrate deploy` on start (after Postgres healthcheck passes).
Seed demo content + accounts:

```bash
docker compose exec api node dist-seed/seed.js
```

> Host port note: if 5432 is already taken on your machine, start with
> `POSTGRES_PORT=55432 docker compose up --build -d` and set `DATABASE_URL` port accordingly
> for local (non-Docker) API runs.

### Demo accounts (created only by the seed, local evaluation only)

| Role | Email | Password (from `.env.example` defaults — change them) |
|---|---|---|
| Admin | `admin@bobby.local` | `Admin123!` |
| Super Admin | `super@bobby.local` | `Super123!` |
| Content Manager | `content@bobby.local` | `Content123!` |
| Moderator | `moderator@bobby.local` | `Mod12345!` |
| Demo parent (+ child profile ليان) | `parent@bobby.local` | `Parent123!` |

These are seed credentials for demonstration, not production accounts. Change
`SEED_ADMIN_PASSWORD` / `SEED_PARENT_PASSWORD` in `.env` before seeding anywhere else.

### AI provider

All AI calls go through the NestJS API — keys never reach web/mobile.

**Bobby Smart Assistant:** chat is intent-aware (Arabic dialect + English) — Bobby
understands requests (story/book/game/quiz/math/word/feeling…), answers deterministic
ones locally (math steps, practice problems with answer-checking, word meanings,
jokes, empathy), remembers the child's likes into their profile, and returns real
`actions` (open this story/book/quiz, play this game) plus next-step `suggestions`
the web/mobile chat renders as buttons. Web chat also restores the last conversation
and supports voice in/out, and a floating assistant widget (same Gemini-backed API)
appears on every child page. Backend-wise the assistant brain is its own
`AssistantService` (intent/memory/local replies/actions), separate from the chat
pipeline in `AiService`. See `docs/AI_SYSTEM.md` → "Assistant layer".

- `AI_PROVIDER=openai` + `OPENAI_API_KEY=...` (+ optional `OPENAI_BASE_URL`, `OPENAI_MODEL`)
  → calls a real OpenAI-compatible chat-completions endpoint.
- Otherwise (default) the API uses the **explicitly labelled mock-dev provider**: responses are
  flagged `isMock: true` in API responses, stored flagged in the DB, and labelled in the UI.
  Nothing pretends mocked output is live AI. See `docs/AI_INTEGRATION.md`.

## Local development (without Docker for the apps)

```bash
docker compose up -d postgres              # or your own Postgres with DATABASE_URL set
cd apps/api && npm install && cp .env.example .env   # no .env.example in app; see root .env.example keys
npx prisma migrate dev && npm run prisma:seed
npm run start:dev                          # terminal 1 — API on :4000
cd ../web && npm install && npm run dev    # terminal 2 — web on :3000
cd ../mobile && npm install && npx expo start   # terminal 3 — Expo (scan QR with Expo Go)
```

For a physical phone, `localhost` does not reach your machine: start Expo with
`EXPO_PUBLIC_API_URL=http://<your-lan-ip>:4000/api/v1 npx expo start`.

## Environment variables

See `.env.example` (root) for the full annotated list: database, JWT secrets/expiry, login
lockout, CORS allowlist, AI provider/keys/limits, web/mobile API URLs, seed credentials.

## Tests

```bash
cd apps/api
npm test            # Jest unit tests (moderation, assistant parser/service, AI mock+streaming, agents, age/XP utils)
npm run test:e2e    # Supertest e2e against a migrated+seeded DATABASE_URL (28 tests)
cd ../web && CHROMIUM_PATH=/usr/bin/chromium npx playwright test   # browser smoke vs running web (or omit path for Playwright-managed Chromium)
```

Web type-check/build: `cd apps/web && npm run build`. Mobile: `cd apps/mobile && npm run typecheck`.

## Repository layout

```
apps/api      NestJS API (modular monolith) + Prisma schema/migrations/seed
apps/web      Next.js + Tailwind web app (Arabic RTL default, English LTR)
apps/mobile   Expo / React Native app (parent + child journeys)
packages/     shared-types, validation, api-client (canonical contracts)
prototype/    the original single-file prototype (reference only)
docs/         architecture, API, security, AI, safety, deployment, testing, academic docs
docker-compose.yml
```

## Documentation

- `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API.md`, `docs/SECURITY.md`
- `docs/AI_INTEGRATION.md`, `docs/AI_SYSTEM.md`, `docs/USER_GUIDE.md`, `docs/CHILD_SAFETY.md`, `docs/DEPLOYMENT.md`, `docs/TESTING.md`
- Compose also runs **Redis** (health-gated; API falls back to memory only if unreachable) and **MinIO** object storage (bucket auto-created); `docker compose --profile proxy up -d` adds an **Nginx** reverse proxy on `:8080`. Backups: `bash scripts/backup.sh`.
- `docs/EXISTING_PROJECT_AUDIT.md`, `docs/FEATURE_MAPPING.md`, `docs/IMPLEMENTATION_STATUS.md`
- `docs/academic/` — SRS, use cases, system/database design, testing report, demo guide

## Troubleshooting

- **API container exits / DB connection errors**: ensure Postgres is healthy
  (`docker compose ps`), ports are free, and `DATABASE_URL` matches the mapped port.
- **401 loop in web**: clear `localStorage` keys `bobby-*-tokens` and log in again
  (refresh rotation revokes old tokens by design).
- **AI replies say “Developer mode”**: expected when `AI_PROVIDER=mock` or no
  `OPENAI_API_KEY` — set `AI_PROVIDER=openai` and a real key, then restart the API.
- **Mobile cannot reach API**: use your machine’s LAN IP in `EXPO_PUBLIC_API_URL`, and make
  sure the API’s `CORS_ORIGINS` is not blocking your dev origin (native apps send no Origin,
  but Expo web does).
- **Prisma postinstall skipped** (some npm configs block install scripts): run
  `node node_modules/@prisma/engines/scripts/postinstall.js` once, then `npx prisma generate`.

## Honest scope note

This is a polished academic MVP with real functionality, not a certified production launch.
Remaining pre-launch work (legal review, COPPA/local-law compliance counsel, penetration test,
managed secrets/KMS, backups, observability, CDN/media pipeline) is listed in
`docs/SECURITY.md` and `docs/CHILD_SAFETY.md`.
