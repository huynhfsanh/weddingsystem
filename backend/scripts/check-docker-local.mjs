import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../..");
const check = `
import assert from 'node:assert/strict';
import { prisma } from './dist/config/prisma.js';
import { answerChatMessage } from './dist/services/chatbot.service.js';
import { signAccessToken } from './dist/utils/jwt.js';
import { extractBudget } from './dist/domain/vietnamese-money.js';
try {
  for (const wording of ['50k','50 nghìn','50 ngàn']) assert.equal(extractBudget('Mình có '+wording),50000);
  const conversion=await answerChatMessage('50k là bao nhiêu?',[]); assert.equal(conversion.content,'50k = 50.000 VNĐ.');
  await prisma.weddingContract.findFirst({select:{damageAmount:true,handedOverAt:true,settlement:true}});
  for(const question of ['Thuc don co mat them phi khong?','Dat coc bao nhieu phan tram?','Ban giao co hu hai thi thanh toan the nao?']) {
    const answer=await answerChatMessage(question,[]); assert.equal(answer.mode,'DATABASE'); assert.doesNotMatch(answer.content,/Dự toán|cần đăng nhập/);
  }
  const user=await prisma.user.findFirstOrThrow({where:{role:{code:'ADMIN'},status:'ACTIVE'}});
  const token=signAccessToken(user.id,'ADMIN',user.tokenVersion);
  const res=await fetch('http://127.0.0.1:4000/api/contracts',{headers:{Authorization:'Bearer '+token}}); assert.equal(res.status,200);
  console.log('Đạt schema quyết toán, chatbot và API Admin trong Docker.');
} finally { await prisma.$disconnect(); }
`;
const result = spawnSync("docker", ["compose", "--env-file", ".env.docker", "-f", "docker-compose.local.yml", "exec", "-T", "backend", "node", "--input-type=module", "-e", check], { cwd: root, encoding: "utf8", windowsHide: true, timeout: 60000 });
if (result.status !== 0) throw new Error("Kiểm tra Docker chưa đạt; không xuất nội dung riêng từ container.");
console.log(result.stdout.trim());
for (const resource of ["/api/health", "/api/packages", "/customer/dashboard"]) {
  const res = await fetch(`http://127.0.0.1:8080${resource}`); assert.equal(res.status, 200);
  if (resource === "/customer/dashboard") {
    const html = await res.text(); const entry = html.match(/src="(\/assets\/[^\"]+\.js)"/)?.[1]; assert.ok(entry); assert.equal((await fetch(`http://127.0.0.1:8080${entry}`)).status, 200);
  }
}
console.log("Đạt HTTP qua Nginx, frontend/JavaScript và API/MySQL tại localhost:8080.");
