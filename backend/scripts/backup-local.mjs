import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env"), quiet: true });
const url = new URL(process.env.DATABASE_URL || "");
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) throw new Error("Công cụ chỉ cho phép nâng cấp database local.");
const folder = path.resolve(import.meta.dirname, "../../tmp/database-backups", new Date().toISOString().replaceAll(":", "-"));
fs.mkdirSync(folder, { recursive: true });
const configPath = path.join(folder, "mysql-client.cnf");
const quote = (value) => '"' + value.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", "\\n").replaceAll("\r", "\\r") + '"';
fs.writeFileSync(configPath, `[client]\nuser=${quote(decodeURIComponent(url.username))}\npassword=${quote(decodeURIComponent(url.password))}\nhost=${url.hostname}\nport=${url.port || "3306"}\n`, { mode: 0o600 });
const backup = path.join(folder, "before-review.sql");
const descriptor = fs.openSync(backup, "wx");
try {
  const executable = process.env.MYSQLDUMP_PATH || "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe";
  const dump = spawnSync(executable, [`--defaults-extra-file=${configPath}`, "--single-transaction", "--no-tablespaces", "--set-gtid-purged=OFF", "--skip-add-drop-table", decodeURIComponent(url.pathname.slice(1))], { stdio: ["ignore", descriptor, "pipe"], encoding: "utf8", windowsHide: true });
  if (dump.status !== 0 || fs.statSync(backup).size < 100) throw new Error("Không tạo được bản sao lưu; chưa sửa database.");
} finally { fs.closeSync(descriptor); fs.unlinkSync(configPath); }
console.log("Đã sao lưu database local tại " + backup);
