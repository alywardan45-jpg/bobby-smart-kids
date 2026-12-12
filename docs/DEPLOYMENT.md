# Deployment

## Docker Compose (recommended for evaluation)

```bash
cp .env.example .env
docker compose up --build -d
docker compose exec api node dist-seed/seed.js   # demo accounts + content (local eval only)
```

Services: `postgres` (16-alpine, healthcheck `pg_isready`, named volume `postgres_data`),
`redis` (7-alpine, healthcheck `redis-cli ping`, volume `redis_data`),
`s3store` — S3-compatible store (LocalStack 3.8.1 S3; see the compose comment for swapping in
real MinIO — upstream MinIO registry images were not pullable from this bench, and the app
targets the generic S3 API with `S3_ENDPOINT` config; the bucket is auto-created by the API on
first presign, volume `s3_data`),
optional `nginx` reverse proxy behind the `proxy` profile
(`docker compose --profile proxy up -d` → http://localhost:${NGINX_PORT:-8080} proxies `/api/` to the API with buffering off for SSE, `/` to web),
`api` (depends on healthy Postgres; CMD runs `prisma migrate deploy` then starts Nest),
`web` (Next.js production build; `NEXT_PUBLIC_API_URL` is a build-time arg — set it in `.env`
before building if the API is not on `http://localhost:4000`).

Seed is **not** run automatically by the containers. Run it once explicitly (above). In
production, seed only reference data you intend to ship, with real admin provisioning —
never the demo passwords.

## Backup & restore

```bash
bash scripts/backup.sh            # pg_dump | gzip → backups/bobby-<timestamp>.sql.gz
gunzip -c backups/bobby-<ts>.sql.gz | docker compose exec -T postgres psql -U bobby -d bobby_smart_kids
```

Back up the `postgres_data`, `redis_data` (cache/queues only — rebuildable), and
`s3_data` volumes (or sync the bucket) on the same schedule; test restores quarterly.
Redis is not a source of truth: losing it degrades to in-memory fallback, never data loss.

Useful commands:

```bash
docker compose logs -f api
docker compose exec api npx prisma migrate status
docker compose exec api node dist-seed/seed.js
docker compose down            # keep data volume
docker compose down -v         # wipe local database volume (destructive)
```

Port conflicts: override `POSTGRES_PORT`, `API_PORT`, `WEB_PORT` in `.env` (e.g.
`POSTGRES_PORT=55432` when 5432 is taken on the host).

## Local (non-Docker) development

Requires Node ≥ 20 and a reachable PostgreSQL. See README “Local development”.
Mobile (Expo) runs outside Docker by design; point `EXPO_PUBLIC_API_URL` at your machine’s
LAN IP for physical devices.

## Production-like hardening checklist (not implemented by Compose — document, then do)

- [ ] TLS termination (reverse proxy example in `infrastructure/nginx/default.conf.example`)
      + HSTS; redirect HTTP→HTTPS.
- [ ] Real secrets from a secrets manager; rotate `JWT_*_SECRET`, DB password, AI key.
- [ ] Web auth via Secure/HttpOnly cookies + CSRF (current MVP uses localStorage tokens).
- [ ] Database backups + restore drills; volume snapshots; upgrade path tested.
- [ ] Resource limits, log aggregation, uptime/health alerting on `/api/v1/health`.
- [ ] Edge rate limiting / WAF in front of auth endpoints; dependency scanning in CI.
- [ ] AI provider: enterprise/zero-retention terms; budget alerts on `AIUsage`.
- [ ] Legal: privacy policy, COPPA/local-law program, retention jobs (see `CHILD_SAFETY.md`).
- [ ] Independent penetration test before serving real children at scale.

## Environment variables

Authoritative annotated list: root `.env.example`. The API also reads `apps/api/.env` when
run locally (Prisma + dotenv). Key groups: database, JWT, lockout, CORS, AI, seed accounts.
