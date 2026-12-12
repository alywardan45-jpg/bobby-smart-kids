# Testing

## What exists

| Suite | Location | Command | Needs |
|---|---|---|---|
| API unit tests | `apps/api/src/**/*.spec.ts` (moderation incl. raw-PII, assistant intent + service, AI mock schema, age/XP/pagination utils) | `cd apps/api && npm test` | nothing |
| API e2e (Supertest) | `apps/api/test/app.e2e-spec.ts` | `cd apps/api && npm run test:e2e` | running Postgres with migrations+seed applied (`DATABASE_URL`) |
| Web build/type-check | `apps/web` | `npm run build` | deps installed |
| Web browser smoke (Playwright) | `apps/web/tests/*.spec.ts` (responsive 360/390/768/1280, floating assistant, parent knowledge card) | `CHROMIUM_PATH=/usr/bin/chromium npx playwright test` | running web+API stack (system Chromium or Playwright-managed browser) |
| Mobile type-check | `apps/mobile` | `npm run typecheck` | deps installed |

## E2E coverage (28 tests) + Playwright browser smoke (9 tests, system Chromium)

Unauthenticated rejection · health · parent register+login · child create+select
(child-scoped token) · seeded stories + reading completion XP · server-scored quiz
(correct answers withheld pre-submit) · math + alphabet game sessions (server-generated
questions, answers withheld) · true/false + fill-in-the-blank scoring (100% server-side) ·
Bobby chat with explicit mock flag · PII moderation (secret not echoed, raw email/phone
withheld verbatim in storage) · streamed PII moderation · assistant context/suggestions
scoped to the owning family (404 cross-family) · child-to-child isolation (404) ·
child token forbidden from parent endpoints (403) · device sessions list · data export +
AI-disable enforcement (403 then re-enable) · feedback + privacy-safe leaderboard
(no ids/emails) · uploads presign staff-only (403s) · content-manager story creation with
relational chapters.

Playwright covers landing/login at 360/390/768/1280 with zero horizontal overflow, the
parent + child pages at 360/768/1280, the floating Bobby assistant open at 360, and the
parent dashboard "what Bobby knows" card.

## Running e2e locally

```bash
docker compose up -d postgres
cd apps/api && npm install
npx prisma migrate dev && npm run prisma:seed
npm run test:e2e
```

E2E registers fresh users with timestamped emails, so it is re-runnable against the same DB.

## AI testing strategy

- Unit tests prove the **mock provider's** structured outputs satisfy the same schema
  validation the live path uses (quiz/story JSON).
- The live provider is verified by an optional credentialed smoke test (see
  `docs/AI_INTEGRATION.md` “Going live checklist”): set `AI_PROVIDER=openai` + a real key,
  call `POST /ai/chat`, assert `isMock=false`. This is intentionally **not** run in CI
  without credentials/secrets.

## Known gaps (honest)

- Playwright covers landing/login/guard/demo-login smoke journeys; deeper browser journeys
  (full story→quiz→game in-browser) remain future work — those flows are covered at API e2e level.
- Mobile is type-checked; no device/emulator run is claimed in this environment.
- Load/performance testing has not been performed; no performance numbers are claimed.
