# Deployment Runbook — Bobby Smart Kids

## 1. Prepare production environment
Do not reuse local `.env` credentials or the bundled LocalStack/Postgres/Redis containers for a public deployment. Provision managed PostgreSQL and Redis with TLS/auth, production S3-compatible storage with HTTPS, a supported AI provider with an approved data-processing policy, and a public domain with TLS termination. Keep the app ports bound to loopback; expose only the TLS-terminating proxy.

```bash
cp .env.production.example .env.production
chmod 600 .env.production
# Populate every value via your secret manager; never commit or paste real secrets into chat/shell history.
set -a; source .env.production; set +a
PRODUCTION_ENV_FILE=.env.production bash scripts/preflight-prod.sh
```

Required values include distinct JWT secrets (32+ chars), TLS-enabled `DATABASE_URL` (`sslmode=require` or stronger), `REDIS_URL` using `rediss://`, production S3 endpoint/credentials, `AI_PROVIDER=openai` and a real provider key, exact HTTPS `CORS_ORIGINS` origin(s), and `NEXT_PUBLIC_API_URL=https://<domain>/api/v1`. `scripts/preflight-prod.sh` intentionally fails on placeholders.

## 2. Validate and bring up the production app
```bash
docker compose -p bobby-prod -f docker-compose.yml -f infrastructure/docker/docker-compose.production.yml --env-file .env.production config --quiet
# Run on a production host only after backups, TLS, firewall and managed services are ready:
docker compose -p bobby-prod -f docker-compose.yml -f infrastructure/docker/docker-compose.production.yml --env-file .env.production --profile proxy up --build -d
```
The production override disables bundled local stores; do NOT enable the `local-only` profile. It hardens API/web containers, disables Swagger, and requires external managed services. The `proxy` profile starts the bundled HTTP-only Nginx on loopback port 8080. Configure a host TLS proxy on 443 to reverse-proxy HTTP to `127.0.0.1:8080` (or implement equivalent routing to the loopback API/web ports) and preserve `/api/` routing. Do not publish API/web ports publicly. Do not run `dist-seed/seed.js` in production; seed only fresh local/demo installs with demo passwords changed first.

## 3. Verify
```bash
# After deployment, run these from the host (the app ports are loopback-only):
curl -fsS https://YOUR_DOMAIN/api/v1/health
curl -fsS -o /dev/null -w '%{http_code}\n' https://YOUR_DOMAIN/
# Internal detailed health only, if INTERNAL_HEALTH_TOKEN is configured:
curl -s -H "x-internal-health: $INTERNAL_HEALTH_TOKEN" https://YOUR_DOMAIN/api/v1/health
```
Run `scripts/smoke-test.sh` only in the local/test environment; it may mutate test state. In production also check API health reports Redis and object storage as `up`, verify backups/restore, alerts, and TLS/HSTS.

## 4. Backup / restore
```bash
bash scripts/backup.sh                                   # backups/bobby-<ts>.sql.gz (0600)
RESTORE_CONFIRM=YES bash scripts/restore.sh backups/bobby-<ts>.sql.gz   # verifies row counts
```
Schedule backups off-host (encrypted at rest in transit/storage). Test restores quarterly.

## 5. Operations
- Logs: structured JSON lines with `x-request-id` correlation IDs (`docker compose logs -f api`).
- Metrics: admin-only `GET /api/v1/admin/metrics` (request/error/AI counters, top normalised routes).
- Scaling notes: API is stateless except in-process metrics/quota lock — run behind a load balancer with Redis reachable; for multi-instance AI quotas use the DB reservation path (already authoritative) and consider Redis-atomic counters.
- Updates: `docker compose build && docker compose up -d`; migrations run automatically on API start (`prisma migrate deploy`).
- Rollback: keep previous images tagged; DB migrations are forward-only — take a backup before upgrading.

## 6. Production gating checklist
TLS (443) + HSTS at the proxy · secrets via manager and rotation · managed Postgres/Redis/S3 with backups/PITR · AI provider DPA and approved retention settings + budget alerts · legal review (privacy/COPPA/GDPR-K/local) · retention/purge jobs · independent pentest · dependency scan and triage (see SECURITY_AUDIT residuals) · physical-device mobile QA + release builds (EAS) · uptime/error alerting · restore drill · incident response owner.
