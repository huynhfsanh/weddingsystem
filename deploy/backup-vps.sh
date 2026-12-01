#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")/.."
backup_dir="backups/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$backup_dir"
docker compose --env-file .env.vps exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysqldump -uroot --single-transaction --no-tablespaces --set-gtid-purged=OFF "$MYSQL_DATABASE"' > "$backup_dir/database.sql"
docker compose --env-file .env.vps exec -T backend tar -C uploads -czf - . > "$backup_dir/uploads.tar.gz"
test -s "$backup_dir/database.sql"
test -s "$backup_dir/uploads.tar.gz"
printf 'Đã sao lưu database và uploads tại %s\n' "$backup_dir"
