#!/usr/bin/env bash
# =============================================================================
# HYTANO Mini PC Nightly Backup Script (PocketBase + Mealie + Umami Postgres)
#
# Huong dan dat cron (chay 3h sang moi ngay):
#   chmod +x infra/scripts/backup-minipc.sh
#   0 3 * * * /opt/hytano/infra/scripts/backup-minipc.sh >> /var/log/hytano-backup.log 2>&1
#
# Bien moi truong tuy chon:
#   BACKUP_DIR=/var/backups/hytano     # Thu muc luu file nen cuc bo
#   RETENTION_DAYS=14                  # So ngay giu ban sao luu cuc bo
#   RCLONE_REMOTE=r2:hytano-backups    # Dat ten remote rclone (Cloudflare R2 / GDrive) de day offsite
# =============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-${INFRA_DIR}/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
RCLONE_REMOTE="${RCLONE_REMOTE:-}"
STAMP="$(date +%Y-%m-%d_%H%M%S)"
WORK_DIR="$(mktemp -d)"
ARCHIVE_PATH="${BACKUP_DIR}/hytano-backup-${STAMP}.tar.gz"

cleanup() {
  rm -rf "${WORK_DIR}"
}
trap cleanup EXIT

mkdir -p "${BACKUP_DIR}"
echo "[$(date -Iseconds)] Bat dau sao luu HYTANO Self-Host..."

# 1. Sao luu Umami Postgres bang pg_dump an toan (khong copy truc tiep file PGDATA khi dang chay)
if docker compose -f "${INFRA_DIR}/docker-compose.yml" ps --status running umami-db >/dev/null 2>&1; then
  echo "  -> Dang dump co so du lieu Umami PostgreSQL..."
  docker compose -f "${INFRA_DIR}/docker-compose.yml" exec -T umami-db \
    pg_dump -U umami -d umami > "${WORK_DIR}/umami-db.sql"
else
  echo "  -> Bo qua umami-db (container chua chay)."
fi

# 2. Sao luu PocketBase (uu tien sqlite3 .backup neu co, tranh khoa WAL)
PB_DATA_DIR="${INFRA_DIR}/data/pocketbase/pb_data"
if [ -d "${PB_DATA_DIR}" ]; then
  mkdir -p "${WORK_DIR}/pocketbase"
  if command -v sqlite3 >/dev/null 2>&1 && [ -f "${PB_DATA_DIR}/data.db" ]; then
    echo "  -> Dang sao luu nong PocketBase SQLite bang sqlite3 .backup..."
    sqlite3 "${PB_DATA_DIR}/data.db" ".backup '${WORK_DIR}/pocketbase/data.db'"
    if [ -f "${PB_DATA_DIR}/auxiliary.db" ]; then
      sqlite3 "${PB_DATA_DIR}/auxiliary.db" ".backup '${WORK_DIR}/pocketbase/auxiliary.db'"
    fi
    if [ -d "${PB_DATA_DIR}/storage" ]; then
      cp -a "${PB_DATA_DIR}/storage" "${WORK_DIR}/pocketbase/storage"
    fi
  else
    echo "  -> Dang sao luu thu muc pb_data..."
    cp -a "${PB_DATA_DIR}" "${WORK_DIR}/pocketbase/pb_data"
  fi
fi

# 3. Sao luu Mealie
MEALIE_DATA_DIR="${INFRA_DIR}/data/mealie"
if [ -d "${MEALIE_DATA_DIR}" ]; then
  echo "  -> Dang sao luu du lieu Mealie..."
  cp -a "${MEALIE_DATA_DIR}" "${WORK_DIR}/mealie"
fi

# 4. Nen thanh 1 goi duy nhat
tar -czf "${ARCHIVE_PATH}" -C "${WORK_DIR}" .
chmod 600 "${ARCHIVE_PATH}"
echo "  -> Da tao ban nen: ${ARCHIVE_PATH} ($(du -h "${ARCHIVE_PATH}" | cut -f1))"

# 5. Don ban sao luu cu qua han RETENTION_DAYS
find "${BACKUP_DIR}" -type f -name "hytano-backup-*.tar.gz" -mtime +"${RETENTION_DAYS}" -delete

# 6. Day len Cloudflare R2 / Google Drive neu da cau hinh RCLONE_REMOTE
if [ -n "${RCLONE_REMOTE}" ]; then
  if command -v rclone >/dev/null 2>&1; then
    echo "  -> Dang dong bo len ${RCLONE_REMOTE}..."
    rclone copy "${ARCHIVE_PATH}" "${RCLONE_REMOTE}/" --transfers 2
    echo "  -> Dong bo offsite thanh cong."
  else
    echo "  -> CANH BAO: Da dat RCLONE_REMOTE nhung may chua cai rclone!"
  fi
fi

echo "[$(date -Iseconds)] Hoan tat sao luu HYTANO."
