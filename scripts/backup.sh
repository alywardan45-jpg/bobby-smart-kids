#!/usr/bin/env bash
# Bobby Smart Kids — logical Postgres backup (local evaluation / small deployments).
# Usage: bash scripts/backup.sh [output_dir]
# Restore (DESTRUCTIVE to the target DB contents; requires explicit confirmation):
#   RESTORE_CONFIRM=YES bash scripts/restore.sh backups/bobby-<stamp>.sql.gz
set -euo pipefail
OUT_DIR="${1:-backups}"
umask 077
mkdir -p "$OUT_DIR"
STAMP=$(date +%Y%m%d-%H%M%S)
FILE="$OUT_DIR/bobby-$STAMP.sql.gz"
TMP_FILE="$FILE.tmp"
docker compose exec -T postgres pg_dump -U "${POSTGRES_USER:-bobby}" -d "${POSTGRES_DB:-bobby_smart_kids}" | gzip > "$TMP_FILE"
gzip -t "$TMP_FILE"
if ! gunzip -c "$TMP_FILE" > /tmp/opencode/bobby-dump-check.sql 2>/dev/null; then echo "FAIL: cannot decompress dump" >&2; exit 6; fi
grep -q "CREATE TABLE" /tmp/opencode/bobby-dump-check.sql || { echo "FAIL: dump missing schema" >&2; exit 6; }
chmod 600 "$TMP_FILE"
mv "$TMP_FILE" "$FILE"
chmod 600 "$FILE"
echo "Backup written: $FILE (mode 600; contains password hashes + child data — protect accordingly)"
echo "Restore: RESTORE_CONFIRM=YES bash scripts/restore.sh $FILE"
