#!/usr/bin/env bash
# Bobby Smart Kids — production preflight: refuse placeholder/default secrets.
# Usage (on the prod host, before `docker compose up`):
#   set -a; source .env.production; set +a; bash scripts/preflight-prod.sh
# Do not place credentials in shell history; prefer a secret manager for env injection.
set -euo pipefail
fail=0
check_secret() {
  local name="$1" value="${2:-}"
  if [[ -z "$value" ]]; then echo "FAIL: $name is empty"; fail=1; return; fi
  case "$value" in
    *CHANGE_ME*|*change-me*|*replace-with*|*dev-only*|minioadmin|*placeholder*)
      echo "FAIL: $name still contains a placeholder/default value"; fail=1 ;;
  esac
  if [[ ${#value} -lt 16 ]]; then echo "FAIL: $name is shorter than 16 chars"; fail=1; fi
}
if [[ -n "${POSTGRES_USER:-}" ]]; then check_secret POSTGRES_PASSWORD "${POSTGRES_PASSWORD:-}"; fi
if [[ -n "${REDIS_PASSWORD:-}" && "${REDIS_URL:-}" == redis://* ]]; then check_secret REDIS_PASSWORD "${REDIS_PASSWORD:-}"; fi
check_secret JWT_ACCESS_SECRET "${JWT_ACCESS_SECRET:-}"
check_secret JWT_REFRESH_SECRET "${JWT_REFRESH_SECRET:-}"
access_secret="${JWT_ACCESS_SECRET:-}"
refresh_secret="${JWT_REFRESH_SECRET:-}"
access_len=${#access_secret}
refresh_len=${#refresh_secret}
if [[ $access_len -lt 32 || $refresh_len -lt 32 ]]; then
  echo "FAIL: JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must each be at least 32 characters"; fail=1
fi
check_secret S3_ACCESS_KEY_ID "${S3_ACCESS_KEY_ID:-}"
check_secret S3_SECRET_ACCESS_KEY "${S3_SECRET_ACCESS_KEY:-}"
check_secret OPENAI_API_KEY "${OPENAI_API_KEY:-}"
for name in POSTGRES_PASSWORD REDIS_PASSWORD; do
  value="${!name:-}"
  if [[ -n "$value" && "$value" =~ [^a-zA-Z0-9_-] ]]; then
    echo "FAIL: $name must use only letters, digits, '_' or '-' (URI/config-safe value)"; fail=1
  fi
done
if [[ "${AI_PROVIDER:-}" != "openai" ]]; then
  echo "FAIL: AI_PROVIDER must be 'openai' for this production compose profile"; fail=1
fi
for name in OPENAI_BASE_URL S3_ENDPOINT CORS_ORIGINS NEXT_PUBLIC_API_URL; do
  value="${!name:-}"
  if [[ "$value" != https://* ]]; then echo "FAIL: $name must be an https:// URL"; fail=1; fi
  case "$value" in
    *CHANGE_ME*|*YOUR_*|*placeholder*|*change-me*) echo "FAIL: $name still contains a placeholder"; fail=1 ;;
  esac
done
IFS=',' read -r -a cors_origins <<< "${CORS_ORIGINS:-}"
for origin in "${cors_origins[@]}"; do
  if [[ "$origin" == https://*/* ]]; then echo "FAIL: each CORS_ORIGINS entry must be an origin only (no path)"; fail=1; fi
done
for name in DATABASE_URL REDIS_URL; do
  value="${!name:-}"
  if [[ "$value" != *://* ]]; then echo "FAIL: $name must be a TLS-enabled service URL"; fail=1; fi
  case "$value" in
    *CHANGE_ME*|*YOUR_MANAGED_*|*placeholder*|*change-me*) echo "FAIL: $name still contains a placeholder"; fail=1 ;;
  esac
done
if [[ "${DATABASE_URL:-}" != *sslmode=require* && "${DATABASE_URL:-}" != *sslmode=verify-ca* && "${DATABASE_URL:-}" != *sslmode=verify-full* ]]; then
  echo "FAIL: DATABASE_URL must require TLS (sslmode=require or stronger)"; fail=1
fi
if [[ "${REDIS_URL:-}" != rediss://* ]]; then
  echo "FAIL: REDIS_URL must use rediss:// TLS"; fail=1
fi
if [[ "${JWT_ACCESS_SECRET:-}" == "${JWT_REFRESH_SECRET:-}" && -n "${JWT_ACCESS_SECRET:-}" ]]; then
  echo "FAIL: JWT secrets must differ"; fail=1
fi
if [[ "${COOKIE_SECURE:-}" != "true" ]]; then
  echo "FAIL: COOKIE_SECURE must be true in production (HTTPS)"; fail=1
fi
if [[ "${API_BIND:-127.0.0.1}" != "127.0.0.1" || "${WEB_BIND:-127.0.0.1}" != "127.0.0.1" || "${NGINX_BIND:-127.0.0.1}" != "127.0.0.1" ]]; then
  echo "FAIL: API_BIND, WEB_BIND, and NGINX_BIND must remain 127.0.0.1 behind external TLS termination"; fail=1
fi
env_file="${PRODUCTION_ENV_FILE:-.env.production}"
if [[ -f "$env_file" && "$env_file" != *.example && "$env_file" != *.example.* ]]; then
  mode="$(stat -c '%a' "$env_file" 2>/dev/null || true)"
  if [[ -n "$mode" && $((8#$mode & 077)) -ne 0 ]]; then
    echo "FAIL: $env_file must not be accessible by group/other users (run chmod 600 $env_file)"; fail=1
  fi
fi
if [[ "$fail" -ne 0 ]]; then echo "Preflight FAILED — refusing to deploy."; exit 1; fi
echo "Preflight OK: production secrets present and non-placeholder."
