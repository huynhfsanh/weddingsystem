import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env"), quiet: true });
const url = new URL(process.env.DATABASE_URL || "");
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) throw new Error("Công cụ chỉ cho phép nâng cấp database local.");
const backend = path.resolve(import.meta.dirname, "..");
const cli = path.resolve(backend, "node_modules/prisma/build/index.js");
const run = (...args) => {
  const result = spawnSync(process.execPath, [cli, ...args], { cwd: backend, encoding: "utf8", windowsHide: true });
  if (result.status !== 0) throw new Error(result.stderr || "Lệnh Prisma thất bại.");
  return result.stdout;
};
const diff = run("migrate", "diff", "--from-schema-datasource", "prisma/schema.prisma", "--to-schema-datamodel", "prisma/schema.prisma", "--script");
const created = [...diff.matchAll(/CREATE TABLE `([^`]+)`/g)].map((match) => match[1]).sort();
const altered = [...diff.matchAll(/ALTER TABLE `([^`]+)`/g)].map((match) => match[1]);
if (JSON.stringify(created) !== JSON.stringify(["attendances", "bank_transactions"]) || altered.some((name) => !created.includes(name)) || /(^\s*(DROP|DELETE|TRUNCATE)\s|\b(MODIFY|CHANGE)\s)/im.test(diff)) throw new Error("Schema hiện tại không khớp baseline đã kiểm chứng; dừng trước khi sửa database.");
const folder = path.resolve(backend, "../tmp/database-backups", new Date().toISOString().replaceAll(":", "-"));
fs.mkdirSync(folder, { recursive: true });
const configPath = path.join(folder, "mysql-client.cnf");
const quote = (value) => '"' + value.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("\n", "\\n").replaceAll("\r", "\\r") + '"';
fs.writeFileSync(configPath, `[client]\nuser=${quote(decodeURIComponent(url.username))}\npassword=${quote(decodeURIComponent(url.password))}\nhost=${url.hostname}\nport=${url.port || "3306"}\n`, { mode: 0o600 });
const backup = path.join(folder, "before-attendance.sql");
const descriptor = fs.openSync(backup, "wx");
try {
  const executable = process.env.MYSQLDUMP_PATH || "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe";
  const dump = spawnSync(executable, [`--defaults-extra-file=${configPath}`, "--single-transaction", "--no-tablespaces", "--set-gtid-purged=OFF", "--skip-add-drop-table", decodeURIComponent(url.pathname.slice(1))], { stdio: ["ignore", descriptor, "pipe"], encoding: "utf8", windowsHide: true });
  if (dump.status !== 0 || fs.statSync(backup).size < 100) throw new Error("Không tạo được bản sao lưu; chưa sửa database.");
} finally { fs.closeSync(descriptor); fs.unlinkSync(configPath); }
console.log("Đã sao lưu database local tại " + backup);
for (const name of ["202609250001_init", "202609250002_package_images", "202609260001_menu_signature", "202609260002_package_selection_dish_images", "202610010001_chatbot_media", "202610070001_password_reset_tokens", "202610070002_site_contents"]) {
  run("migrate", "resolve", "--applied", name);
  console.log("Đã ghi nhận baseline " + name);
}
console.log(run("migrate", "deploy"));
console.log(run("migrate", "diff", "--from-schema-datasource", "prisma/schema.prisma", "--to-schema-datamodel", "prisma/schema.prisma", "--exit-code"));
