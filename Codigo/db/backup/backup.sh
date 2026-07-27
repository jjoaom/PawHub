#!/bin/sh
set -e

BACKUP_DIR="${BACKUP_DIR:-/backups}"
MYSQL_HOST="${MYSQL_HOST:-mysql-db}"
MYSQL_PORT="${MYSQL_PORT:-3306}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"

DATE=$(date +%Y%m%d_%H%M%S)
DUMP_FILE="${BACKUP_DIR}/petcare_${DATE}.sql"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting backup..."

mysqldump \
  -h "${MYSQL_HOST}" \
  -P "${MYSQL_PORT}" \
  -u root \
  -p"${MYSQL_ROOT_PASSWORD}" \
  --single-transaction \
  --routines \
  --triggers \
  --all-databases \
  > "${DUMP_FILE}" 2>/tmp/dump.err

if [ $? -ne 0 ]; then
  echo "[ERROR] Backup failed: $(cat /tmp/dump.err)"
  exit 1
fi

gzip -f "${DUMP_FILE}"
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup saved: ${DUMP_FILE}.gz"

# Remove backups older than RETENTION_DAYS
find "${BACKUP_DIR}" -name "petcare_*.sql.gz" -mtime "+${RETENTION_DAYS}" -delete
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Cleanup done. Retention: ${RETENTION_DAYS} days."

# Mostra resumo
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backups atuais:"
ls -lh "${BACKUP_DIR}"/*.sql.gz 2>/dev/null | awk '{print "  " $5 " " $NF}'