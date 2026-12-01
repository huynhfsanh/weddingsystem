import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
const root = path.resolve(import.meta.dirname, "../..");
const folder = path.join(root, "tmp/docker-backups", new Date().toISOString().replaceAll(":", "-"));
fs.mkdirSync(folder, { recursive: true });
const compose = (args) => {
  const result = spawnSync("docker", ["compose", "--env-file", ".env.docker", "-f", "docker-compose.local.yml", ...args], { cwd: root, encoding: "utf8", windowsHide: true, timeout: 120000 });
  if (result.status !== 0) throw new Error("Không sao lưu được Docker local; chưa cập nhật container.");
};
compose(["exec", "-T", "mysql", "sh", "-c", 'umask 077; MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysqldump -uroot --single-transaction --no-tablespaces --set-gtid-purged=OFF "$MYSQL_DATABASE" > /tmp/before-settlement.sql']);
compose(["cp", "mysql:/tmp/before-settlement.sql", path.join(folder, "database.sql")]);
compose(["exec", "-T", "backend", "tar", "-C", "/app/backend/uploads", "-czf", "/tmp/before-settlement-uploads.tar.gz", "."]);
compose(["cp", "backend:/tmp/before-settlement-uploads.tar.gz", path.join(folder, "uploads.tar.gz")]);
if (fs.statSync(path.join(folder, "database.sql")).size < 100) throw new Error("Bản sao SQL chưa hợp lệ.");
console.log(`Đã sao lưu database và uploads Docker vào ${path.relative(root, folder)}.`);
