import fs from "node:fs";
import { spawnSync } from "node:child_process";
const args = ["compose", "--env-file", ".env.docker", "-f", "docker-compose.local.yml"];
const database = `gw_qa_20261125_${Date.now()}`;
const run = argv => { const r = spawnSync("docker", [...args, ...argv], { encoding: "utf8", windowsHide: true, timeout: 180000, maxBuffer: 4 * 1024 * 1024 }); if (r.status !== 0) { fs.writeFileSync("tmp/maintenance-2026-11-25/qa-isolated-error.log", (r.stdout || "") + (r.stderr || "")); throw Error("Kiểm thử QA chưa đạt; xem log riêng."); } return r.stdout; };
const sql = statement => run(["exec", "-T", "mysql", "sh", "-c", 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot -e "$1"', "sh", statement]);
let created = false;
try {
  sql(`CREATE DATABASE ${database}; GRANT ALL PRIVILEGES ON ${database}.* TO 'wedding_app'@'%';`); created = true;
  run(["cp", "backend/scripts/check-flows-isolated.mjs", "backend:/app/backend/scripts/check-flows-isolated.mjs"]);
  const output = run(["exec", "-T", "-e", `QA_DATABASE=${database}`, "backend", "node", "scripts/check-flows-isolated.mjs"]);
  fs.writeFileSync("tmp/maintenance-2026-11-25/qa-isolated-result.json", output);
  console.log(output.trim());
} finally {
  if (created && /^gw_qa_20261125_\d+$/.test(database)) { sql(`REVOKE ALL PRIVILEGES ON ${database}.* FROM 'wedding_app'@'%'; DROP DATABASE ${database};`); console.log("Đã xóa riêng database QA tạm; database thật giữ nguyên."); }
}
