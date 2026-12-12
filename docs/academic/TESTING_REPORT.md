# Testing Report — Bobby Smart Kids

## Strategy

1. **Unit tests (Jest)** for pure/risky logic: moderation classification (PII, danger,
   injection, profanity, output replacement), mock-provider structured-output schemas,
   age/level/pagination math. No infrastructure required → fast, deterministic.
2. **API integration/e2e tests (Supertest + Jest)** booting the real Nest app against a real
   migrated+seeded PostgreSQL, exercising full journeys over HTTP with real JWTs.
3. **Build gates:** `nest build` (API), `next build` (web, includes type checking),
   `tsc --noEmit` (mobile).
4. **Live-provider smoke (manual, credentialed):** documented procedure; not run without secrets.

## Executed results (observed on the development bench, 2026-12-08)

| Check | Command | Result |
|---|---|---|
| Prisma schema validate | `npx prisma validate` | valid (after adding Book↔ReadingProgress back-relation) |
| API build | `npm run build` | passes (2 initial TS errors found & fixed) |
| API unit tests | `npm test` | **12 passed** (3 suites: moderation 6, AI provider 3, utils 3) |
| Migration | `prisma migrate dev --name init` | applied `20261208170001_init` |
| Seed | `npm run prisma:seed` | demo admin/parent/child + 6 stories, 6 books, 3 quizzes, 3 games, 5 achievements |
| API e2e | `npm run test:e2e` | **11 passed** (auth, child select, reading XP, server-scored quiz, math game, chat+mock flag, PII moderation, child-to-child isolation, child-token 403) |
| Web production build | `npm run build` | passes, 17 routes (1 TS `mode`/`role` typo found & fixed) |
| Runtime smoke | `curl /api/v1/health`, web `/` | `{"status":"ok","database":"up","ai":{...,"isMock":true}}`; web HTTP 200 |
| Mobile type-check | `npm run typecheck` | passes |
| Mobile bundle | `npx expo export --platform ios` | bundles successfully (1.71 MB) |
| Docker build/up | `docker compose build && up -d` | both images build; health-gated stack (Postgres+Redis+S3 healthy); in-container seed succeeds; smoke test passes; web+Swagger HTTP 200; `/health` reports database+redis+storage `up` |
| Browser smoke (Playwright, system Chromium) | `npx playwright test` | **4/4 passed** (landing RTL, login form, child-guard redirect, seeded demo login → parent dashboard) |

## Known limitations

- Playwright covers smoke journeys only; full in-browser story→quiz→game journeys remain future work (covered at API e2e level).
- Mobile verified by type-check; no emulator/device run is claimed from this environment.
- Live OpenAI provider not exercised without credentials (mock path fully tested; live path
  shares the same service code and is verified by the documented smoke procedure).
- No load/performance testing performed; no performance claims made.
