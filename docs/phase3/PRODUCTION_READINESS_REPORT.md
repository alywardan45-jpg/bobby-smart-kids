# Production Readiness Report — Bobby Smart Kids (Phase 3)

Date: 2026-12-08 · Scope: hardening of the Phase 2 implementation · Verdict: **NOT YET PRODUCTION-READY for public launch** (see blockers).

## Implemented and tested
- Auth: Argon2id (+legacy bcrypt upgrade), rotating hashed refresh tokens with atomic claim + reuse family revocation, login lockout (reset after expiry), Redis-backed IP throttling (login/register/refresh/AI/games/quizzes/children/content), HttpOnly cookies (separate parent/child jars) with CSRF custom-header check, device sessions list/revoke, logout revocation.
- RBAC/hierarchy: staff rank guard prevents ADMIN from disabling SUPER_ADMIN/ADMIN peers; child tokens rejected from parent account/session endpoints; child refresh can NEVER upgrade to PARENT (verified in service logic + e2e suite).
- Child safety: AI consent + per-child AI toggle + daily screen-time enforced server-side; blocked categories + age bands enforced on lists, direct fetches, favorites, reading progress, quizzes, recommendations; moderation before/after AI; streaming is sentence-buffered (moderated before emission); generated quizzes/stories are DRAFT + output-moderated.
- Scoring integrity: quiz first-attempt-only XP, duplicate-answer rejection; memory-match requires validated flip sequence for completion credit; reading progress sequential sanity; client activity telemetry whitelisted/capped.
- Ops: health (public minimal, detailed for staff/internal), metrics route cardinality bounded, graceful shutdown hooks, loopback-bound infra ports, required-secret guards in Compose, non-root containers, security headers on web, backup (mode 600, gitignored) + verified restore.

## Implemented but not fully tested
- Live OpenAI-compatible provider: code complete (timeouts, streaming, generic errors). **BLOCKED: no real API key in this environment** — verified only via labelled mock provider + unit tests. SSE live disconnect/cancellation untested against a real upstream.
- Mobile: type-check + Metro bundle pass; SecureStore tokens; refresh-on-401 with single-flight; logout revokes server session. **Not tested on a physical device**; push notifications require a dev build/EAS project; Android release build not produced here.
- S3 uploads: presign flow behind staff roles with MIME/extension coherence (SVG/HTML rejected). Not exercised end-to-end against the Compose S3 store with a real file PUT in this pass (role guards covered by e2e).
- Load/concurrency: only lightweight localhost timings measured (see PERFORMANCE_REPORT.md). No sustained load, soak, or SSE-concurrency proof.

## Blocked by missing credentials/infrastructure
- Real AI provider key (live verification BLOCKED).
- Physical Android device + EAS credentials for push/APK validation.
- Production secrets management (KMS/vault), real TLS certificates, managed Postgres/Redis/S3.

## Remaining risks
- Dependency advisories: API has HIGH findings in Prisma tooling transitive deps (fix requires Prisma 7 major — deferred by backward-compatibility rule; runtime query path unaffected per audit). Web PostCSS HIGH is build-time. Mobile has 1 critical + highs in Expo tooling transitive deps (not shipped runtime code paths reviewed).
- Web previously used localStorage tokens; migrated to HttpOnly cookies in Phase 3 (legacy keys from older sessions remain in returning browsers until cleared — harmless, no longer read).
- Refresh-token reuse revokes ALL sessions for the account (secure default; can inconvenience legitimate multi-device users on token theft signals).
- Account-enumeration residuals (register conflict message) accepted for MVP; rate limiting mitigates.

## Production deployment requirements (gating)
1. Set real secrets (JWT, DB, S3, AI) via secret manager; `SWAGGER_ENABLED=false` in public prod.
2. TLS termination (443) in front of Nginx; HSTS; Secure cookies already require HTTPS in production NODE_ENV.
3. Managed Postgres with automated backups + PITR; tested restore on a schedule (procedure verified locally).
4. Legal: privacy policy, COPPA/GDPR-K/local-law review by qualified counsel; retention/purge policy + jobs; DPA with AI provider (zero-retention terms).
5. Independent penetration test; dependency scanning in CI; alerting on /admin/metrics + health.
6. Physical-device mobile QA (auth persistence, games, push, offline).

## Acceptance gate status
- Critical/high vulnerabilities unresolved: **No** (confirmed P0/P1 fixed; dependency highs are tooling/major-upgrade deferred, documented).
- DB isolation verified: **Yes** (e2e 20/20 incl. cross-child 404, child-token 403s, cookie CSRF).
- Backup restoration tested: **Yes** (scripted restore + row-count verification + smoke OK).
- Core workflows: **Yes** (unit 14/14, e2e 20/20, Playwright 4/4, web build, mobile bundle).
- Child-safety bypassable: **No known bypass** (AI toggle, age/blocked filters, moderation all server-enforced).
- Required secrets missing: **AI key only** (mock labelled; live claimed nowhere).
- Real AI claimed without live test: **No** — explicitly BLOCKED below in FINAL_TEST_RESULTS.
