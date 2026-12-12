# Security

Baseline: OWASP ASVS-oriented hardening appropriate for a children's product MVP.

## Implemented

- **Password storage:** Argon2id for new hashes (legacy bcrypt hashes verify once and are
  transparently upgraded on successful login). Plaintext never stored or logged.
- **Staff RBAC:** roles PARENT / CHILD (scoped token) / CONTENT_MANAGER / MODERATOR / ADMIN /
  SUPER_ADMIN (satisfies all staff requirements). Content writes require content-manager+;
  moderation review includes moderators; user administration is admin-only.
- **Web cookies:** login/register/refresh also set HttpOnly SameSite=Lax cookies
  (`bobby_access`, `bobby_refresh` scoped to `/api/v1/auth`); cookie-authenticated mutations
  additionally require the `x-bobby-client` custom header (CSRF defense). Bearer remains for mobile.
- **Sessions/devices:** refresh-token rows are device sessions (user-agent recorded);
  users can list/revoke them (`/auth/sessions`).
- **Tokens:** short-lived JWT access tokens (default 15 min, `JWT_ACCESS_EXPIRES_IN`);
  refresh JWTs whose SHA-256 hash is stored server-side, with **rotation + revocation**
  (each refresh revokes the predecessor; logout revokes). Refresh tokens are validated
  against both signature and DB state (revoked/expired ⇒ rejected).
- **Login throttling/lockout:** failed attempts counted per account; at
  `LOGIN_MAX_FAILED_ATTEMPTS` (default 5) the account locks for `LOGIN_LOCK_MINUTES` (15).
- **Authorization:** global JWT guard + role guard (`PARENT`/`CHILD`/`ADMIN`). Child tokens
  are scoped to a single `childId`; parent access to children is ownership-checked in the
  service layer on every path (`assertChildAccess` / `assertParentOwnsChild`). A child token
  calling parent endpoints (e.g. `GET /children`) is rejected with 403 — covered by e2e tests.
- **Input validation:** class-validator DTOs with whitelist mode on every endpoint
  (unknown fields rejected), bounds on strings/arrays/numbers.
- **Injection/XSS:** Prisma parameterized queries only (no raw SQL string building except a
  constant `SELECT 1` health ping). Web/mobile render user/AI text as text nodes, never
  `innerHTML` (the prototype's chat XSS pattern was removed).
- **Scores are server-authoritative:** quiz answers, math answers, word solutions, memory
  pair counts, and XP awards are computed/validated server-side; reward ledger rows are
  unique per (child, source) so claims cannot be duplicated.
- **HTTP hardening:** Helmet headers; CORS allowlist from `CORS_ORIGINS` env (no wildcard
  with credentials); secrets only via environment variables; AI keys exist only in the API.
- **Audit logging:** registrations, admin mutations, settings changes, deletion requests.
- **Data minimization in logs:** moderation events store a hash of flagged text, not the text.

## Transport / session notes

- Web stores tokens in `localStorage` for this MVP (SPA pattern). **Before a real launch**,
  migrate web auth to Secure/HttpOnly/SameSite cookies with CSRF tokens — the API already
  enables credentialed CORS in anticipation, and refresh rotation limits exposure either way.
- Serve only over HTTPS in any deployed environment; add HSTS at the proxy.

## Known limitations / required pre-launch work (honest list)

1. No email verification / password reset flow yet (add tokenized reset with expiry + enumeration-safe responses).
2. No CAPTCHA/bot defense on auth endpoints; rely on lockout + (at launch) edge rate limiting.
3. No file uploads in the MVP (avatars are emoji strings) — if uploads are added, enforce
   size limits, MIME sniffing server-side, and virus scanning.
4. Dependencies should be scanned in CI (`npm audit`) and images rebuilt on base-image updates.
5. Backups, PITR, and disaster recovery are deployment concerns (see `docs/DEPLOYMENT.md`).
6. A penetration test has **not** been performed; do not claim one. Book an independent test
   before serving real children at scale.
7. COPPA / local child-data law compliance needs legal review (see `docs/CHILD_SAFETY.md`) —
   engineering controls here support, but do not by themselves establish, legal compliance.

## Reporting secrets

Never commit `.env` (git-ignored). Rotate `JWT_*_SECRET` and `OPENAI_API_KEY` immediately if
they were ever exposed; rotating JWT secrets invalidates all sessions, which is the desired
incident response.
