#!/usr/bin/env bash
# Bobby Smart Kids — API smoke test against a running stack (Docker or local).
# Usage: bash scripts/smoke-test.sh [API_BASE]   e.g. http://localhost:4000/api/v1
set -euo pipefail
API="${1:-http://localhost:4000/api/v1}"
echo "== health =="
curl -fsS "$API/health"; echo
echo "== seeded parent login =="
TOKENS=$(curl -fsS -X POST "$API/auth/login" -H 'Content-Type: application/json' \
  -d '{"email":"parent@bobby.local","password":"Parent123!"}')
ACCESS=$(printf '%s' "$TOKENS" | python3 -c 'import sys,json;print(json.load(sys.stdin)["accessToken"])')
echo "access token acquired (${#ACCESS} chars)"
echo "== children =="
curl -fsS "$API/children" -H "Authorization: Bearer $ACCESS" | python3 -c 'import sys,json; d=json.load(sys.stdin); print([c["displayName"] for c in d])'
echo "== stories (parent token) =="
curl -fsS "$API/stories?limit=3" -H "Authorization: Bearer $ACCESS" | python3 -c 'import sys,json; d=json.load(sys.stdin); print("total:", d["total"], "| first:", d["items"][0]["title"])'
echo "== unauthenticated must be 401 =="
code=$(curl -s -o /dev/null -w '%{http_code}' "$API/stories")
echo "GET /stories without token -> $code"; [ "$code" = "401" ]
echo "SMOKE OK"
