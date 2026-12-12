# Security Audit — Bobby Smart Kids (Phase 3)

Method: two independent static audits (API; web/mobile/infra) with file:line evidence, followed by targeted fixes and regression tests. Dynamic verification via Jest unit + Supertest e2e (20 tests) + Playwright (4 tests). No destructive testing against production data (none exists).

## Findings and dispositions

### P0 — CRITICAL (fixed)
1. **Child refresh upgraded to PARENT role** (`auth.service.ts` refresh path). Child-scoped refresh tokens retained parent DB role on rotation. **Fixed:** signed role preserved (`CHILD` stays `CHILD`); guard also rejects child tokens missing `childId` and cookie-audience mismatches. Covered by e2e child-token tests.

### P1 — HIGH (fixed)
2. **Child tokens acted as parent on account endpoints** (`/auth/me`, `/auth/sessions`, device-token). **Fixed:** `@Roles(PARENT/ADMIN/SUPER_ADMIN…)` on account/session/device-token routes; child tokens receive 403.
3. **Streamed AI output emitted before moderation.** **Fixed:** sentence-buffered streaming — chunks accumulate to a sentence/kısa prefix, are moderated, and only then emitted; flagged output is replaced and logged. Client disconnect aborts the provider stream via generator termination.
4. **AI-generated quizzes auto-PUBLISHED without output moderation.** **Fixed:** generated quizzes are `DRAFT`; every question/option/explanation is output-moderated before persistence (flagged generation rejected). Generated stories likewise moderated (already DRAFT).
5. **Non-super ADMIN could disable SUPER_ADMIN.** **Fixed:** hierarchy rank check in `AdminService.setUserStatus` (equal/higher staff rank cannot be disabled; ADMIN/SUPER_ADMIN targets protected).

### P2 — MEDIUM (fixed)
6. **Refresh rotation race / no reuse detection.** Fixed: atomic `updateMany` claim; reuse of a revoked token revokes all active sessions for the account.
7. **XP farming** (memory counts trusted, quiz retake XP, client durations). Fixed: memory completion requires validated flip sequence; quiz XP first-attempt-per-quiz only; duplicate answers rejected; client activity telemetry whitelisted + duration capped (600s); reading progress sequential sanity.
8. **Lockout non-atomic + re-lock after expiry; pending-deletion login.** Fixed: expired lock resets failure window to 1; `PENDING_DELETION` accounts cannot log in; IP throttling layer added (10/min login bucket via Redis/in-memory).
9. **AI quota race.** Fixed: per-child serialized quota lock with pre-call usage reservation row (`capability=reserved`), finalised after the call; reservation deleted on failure.
10. **Age/blocked bypasses** (`?age=` widening, direct fetches, recommendations). Fixed: child context authoritative everywhere; direct story/book/quiz fetch + favorites + recommendations enforce age band + blocked categories; submit limited to PUBLISHED quizzes.
11. **Global leaderboard enumerated other families' children (first names).** Fixed: restricted to ADMIN/SUPER_ADMIN (e2e asserts parent 403).
12. **Disabled/demoted users keep access until expiry.** Partially mitigated: refresh re-checks DB status (rotation fails when disabled/PENDING_DELETION); access tokens remain valid ≤15 min by design (short-lived). Full immediate revocation would need a denylist — documented residual.
13. **Narrow PII patterns** (home/school/address phrasings missed). Expanded Arabic/English patterns (`أعيش في`, `my school is`, street-number forms, etc.). Residual risk accepted: pattern moderation is a seatbelt, not a guarantee — system prompt + output moderation remain.

### P2 — Web/Infra (fixed)
14. Compose default secrets + production NODE_ENV. Fixed: JWT/S3 secrets are required (`:?` guards); infra ports loopback-bound (`127.0.0.1`), Nginx bind configurable with loopback default; authenticated health details gated.
15. Web tokens in localStorage. Fixed: web is now HttpOnly-cookie-only (separate parent/child jars); API omits tokens from web response bodies; no token storage in web JS.
16. Demo credentials in shipped UI. Fixed: login demo hint only when `NEXT_PUBLIC_SHOW_DEMO_HINTS=true`; removed from mobile binary text. Seed defaults remain for local evaluation only (documented; must be changed before any non-local seed).
17. Plaintext backups, not gitignored. Fixed: `backups/` gitignored; backups written 0600 with atomic tmp→final; restore requires `RESTORE_CONFIRM=YES`, tolerates existing-object notices, verifies row counts.

### P3 — LOW (fixed / accepted)
18. Mobile: no refresh (added single-flight refresh-on-401 + timeouts), logout local-only (now revokes server-side), push registration auth closure bug (now sends the fresh login token explicitly), silent empty-on-error lists (requests now time out and surface errors in the API layer; full offline UX remains future work), cleartext default URL (dev default only; production must set HTTPS `EXPO_PUBLIC_API_URL`).
19. Web refresh race (single-flight added), chat stream bypass (cookie-only stream now).
20. Security headers (Next headers: CSP incl. `frame-ancestors 'none'`, nosniff, DENY framing, referrer/permissions policies), non-root containers, `.dockerignore`, Swagger env-gated (`SWAGGER_ENABLED=false` for prod), metrics cardinality bounded (normalized route templates, 200-entry cap, OTHER bucket), provider errors genericised (no upstream bodies to clients), upload MIME/extension coherence + SVG rejection, download-URL ownership/staff checks, feedback `childId` ownership verified, throttles added to games/quizzes/children/content/feedback/uploads mutations, deletion flow now calls server logout + clears legacy keys.
21. Accepted residuals: register-conflict account enumeration (mitigated by throttling); public health still returns liveness only; cookie `Secure` requires HTTPS deployments (compose dev HTTP is loopback-only).

## Clean areas (verified)
SQL injection (Prisma parameterization; only constant `SELECT 1` raw), SSRF (fetch targets operator-configured provider only), XSS in web (React text rendering; no dangerouslySetInnerHTML), open redirects (hardcoded routes), secrets in client code (none), password hashes excluded from responses/logs.

## Dependency vulnerabilities (npm audit, observed)
- API: 4 HIGH — Prisma 7 tooling transitive (`deepmerge-ts` stack exhaustion, `effect` ReDoS via `@prisma/config`). Fix available only as major Prisma 7. Deferred under backward-compatibility rule; these are CLI/config-path deps, not the runtime query path. **Action before prod:** schedule Prisma 7 upgrade with full regression.
- Web: 1 HIGH — PostCSS via Next (build-time CSS stringify XSS); fix is Next 16 major. Build-time only.
- Mobile: 1 critical + 5 high in Expo/Metro tooling transitives. Re-audit after Expo SDK upgrade; not present in shipped JS bundle paths reviewed.
- No criticals in API/web runtime deps.
