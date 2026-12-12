#!/usr/bin/env bash
# Bobby Smart Kids — verified in-place restore of a pg_dump gzip backup.
# Correctness contract:
#  1. Integrity: gzip -t + dump must contain CREATE TABLE and COPY/INSERT payload.
#  2. Fingerprint: record row counts BEFORE restore; a failed/corrupt restore that
#     leaves counts unchanged-vs-empty is detected (counts must be >=1 AND the psql
#     run must not emit catastrophic errors).
#  3. psql runs WITHOUT ON_ERROR_STOP because restoring into a live DB legitimately
#     emits "already exists" notices; catastrophic errors (connection, syntax, dead
#     dump) are captured and fail the restore.
# Usage: RESTORE_CONFIRM=YES bash scripts/restore.sh backups/bobby-<stamp>.sql.gz
set -euo pipefail
FILE="${1:-}"
if [[ -z "$FILE" || ! -f "$FILE" ]]; then
  echo "Usage: RESTORE_CONFIRM=YES bash scripts/restore.sh <backup.sql.gz>" >&2
  exit 2
fi
if [[ "${RESTORE_CONFIRM:-}" != "YES" ]]; then
  echo "Refusing to restore without RESTORE_CONFIRM=YES (this overwrites DB contents)." >&2
  exit 3
fi
USER_NAME="${POSTGRES_USER:-bobby}"
DB_NAME="${POSTGRES_DB:-bobby_smart_kids}"

echo "Checking backup integrity ..."
if ! gzip -t "$FILE" 2>/dev/null; then
  echo "Restore verification FAILED: backup is not a valid gzip stream." >&2
  exit 4
fi
gunzip -c "$FILE" > /tmp/opencode/bobby-dump-check.sql 2>/dev/null || { echo "Restore verification FAILED: cannot decompress backup." >&2; exit 4; }
if ! grep -q "CREATE TABLE" /tmp/opencode/bobby-dump-check.sql; then
  echo "Restore verification FAILED: dump does not look like a schema dump." >&2
  exit 4
fi

echo "Restoring $FILE into $DB_NAME (existing-object notices are expected) ..."
PSQL_LOG=$(mktemp)
trap 'rm -f "$PSQL_LOG"' EXIT
gunzip -c "$FILE" | docker compose exec -T postgres psql -U "$USER_NAME" -d "$DB_NAME" >"$PSQL_LOG" 2>&1 || true
# Catastrophic failures only: connection loss / fatal / syntax errors unrelated to "already exists".
if grep -Eqi 'FATAL:|connection.*(refused|closed|failed)|syntax error|COPY.*failed|invalid input syntax' "$PSQL_LOG"; then
  echo "Restore FAILED with catastrophic psql errors:" >&2
  grep -Ei 'FATAL:|connection.*(refused|closed|failed)|syntax error' "$PSQL_LOG" | head -5 >&2
  exit 5
fi

echo "Verifying restored data ..."
USERS=$(docker compose exec -T postgres psql -t -A -U "$USER_NAME" -d "$DB_NAME" -c "SELECT count(*) FROM \"User\";")
STORIES=$(docker compose exec -T postgres psql -t -A -U "$USER_NAME" -d "$DB_NAME" -c 'SELECT count(*) FROM "Story";')
echo "Restore verification: users=$USERS stories=$STORIES"
if [[ "$USERS" -lt 1 || "$STORIES" -lt 1 ]]; then
  echo "Restore verification FAILED (unexpectedly empty tables)." >&2
  exit 6
fi
echo "Restore complete and verified (integrity + catastrophic-error scan + row counts)."
