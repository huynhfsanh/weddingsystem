import assert from "node:assert/strict";
import { prisma } from "../dist/config/prisma.js";
import { answerChatMessage } from "../dist/services/chatbot.service.js";
const turns = [];
try {
  const packages = await prisma.weddingPackage.findMany({ where: { isActive: true }, orderBy: [{ basePrice: "asc" }, { name: "asc" }], take: 100 });
  for (const question of ["tôi cần tư vấn tiệc cưới 50k trở lên", "gói cưới 50k", "gói cưới đúng 50k"]) {
    const exact = question.includes("đúng");
    const minimum = question.includes("trở lên");
    const expected = packages.filter((p) => exact ? Number(p.basePrice) === 50000 : minimum ? Number(p.basePrice) >= 50000 : Number(p.basePrice) <= 50000);
    const answer = await answerChatMessage(question, turns);
    assert.equal(answer.mode, "DATABASE"); assert.match(answer.content, /50\.000 VNĐ/); assert.doesNotMatch(answer.content, /Ngân sách dự kiến/);
    for (const p of expected.slice(0, 5)) assert.ok(answer.content.includes(`${p.name}: `));
    for (const p of packages.filter((p) => !expected.includes(p))) assert.ok(!answer.content.includes(`${p.name}: `));
    if (!expected.length) assert.match(answer.content, /không có gói đang hoạt động khớp/);
    turns.push({ role: "USER", content: question }, { role: "ASSISTANT", content: answer.content });
    console.log(`Đạt lọc ${exact ? "đúng 50.000" : minimum ? "từ 50.000 trở lên" : "tối đa 50.000"} VNĐ với dữ liệu thật: ${expected.length} gói khớp; không trả gói ngoài điều kiện.`);
  }
} finally { await prisma.$disconnect(); }
