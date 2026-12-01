import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import path from "node:path";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env"), quiet: true });
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(process.env.DATABASE_URL || "").hostname)) throw new Error("Chỉ kiểm tra database local.");
const { prisma } = await import("../dist/config/prisma.js");
const { openai } = await import("../dist/config/openai.js");
const { answerChatMessage } = await import("../dist/services/chatbot.service.js");
const { signAccessToken } = await import("../dist/utils/jwt.js");
if (openai) openai.responses.create = async () => ({ output_text: "" });
const base = process.env.SMOKE_API_URL || "http://localhost:4000/api";
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(base).hostname)) throw new Error("Chỉ kiểm tra API local.");
const rollback = new Error("ROLLBACK_CHATBOT_QA");
let temporaryId;
try {
  const quote = await answerChatMessage("Chi phí gói cưới 20 bàn", []);
  assert.equal(quote.mode, "DATABASE");
  assert.ok(!quote.content.startsWith("Xin chào"));
  const policy = await answerChatMessage("Chính sách hủy tiệc và hoàn cọc", []);
  assert.equal(policy.mode, "DATABASE");
  const capacity = await answerChatMessage("Ngày 20/12/2099 còn lịch không?", []);
  assert.match(capacity.content, /Ngày 2099-12-20/);
  assert.match(capacity.content, /không giữ ngày/);
  const turns = [];
  for (const question of ["Xin chào, tư vấn cho tôi 20 bàn", "Ngày 20/12/2099 còn tổ chức được không?", "Chi phí gói hiện đại là bao nhiêu?", "Ngày 20/12/2099 còn tổ chức được không?"]) {
    const result = await answerChatMessage(question, turns);
    if (question.startsWith("Ngày")) {
      assert.match(result.content, /Ngày 2099-12-20/);
      assert.doesNotMatch(result.content, /Dự toán|Ngân sách dự kiến/);
      assert.deepEqual(result.media, []);
    }
    turns.push({ role: "USER", content: question }, { role: "ASSISTANT", content: result.content });
  }
  const customer = await prisma.user.findFirst({ where: { status: "ACTIVE", role: { code: "CUSTOMER" } }, select: { id: true, tokenVersion: true } });
  assert.ok(customer, "Cần Customer hoạt động để kiểm tra API đọc.");
  const token = signAccessToken(customer.id, "CUSTOMER", customer.tokenVersion);
  const response = await fetch(`${base}/chatbot/conversations`, { headers: { Authorization: `Bearer ${token}` } });
  assert.equal(response.status, 200);
  assert.ok(Array.isArray((await response.json()).data));
  try {
    await prisma.$transaction(async (tx) => {
      const conversation = await tx.chatbotConversation.create({ data: { title: "QA rollback chatbot" } });
      temporaryId = conversation.id;
      const clientRequestId = randomUUID();
      const data = { conversationId: conversation.id, clientRequestId, role: "USER", content: "Dữ liệu giả để kiểm tra unique" };
      await tx.chatbotMessage.create({ data });
      await assert.rejects(() => tx.chatbotMessage.create({ data }), (error) => error.code === "P2002");
      await tx.chatbotMessage.create({ data: { ...data, role: "ASSISTANT" } });
      throw rollback;
    });
  } catch (error) { if (error !== rollback) throw error; }
  assert.equal(await prisma.chatbotConversation.count({ where: { id: temporaryId } }), 0);
  assert.equal(await prisma.chatbotMessage.count({ where: { conversationId: temporaryId } }), 0);
  console.log("Đạt đọc gói/FAQ/capacity và chuỗi chuyển chủ đề báo giá → lịch → giá → lịch bằng MySQL thật; HTTP đọc hội thoại chính chủ và unique mã gửi lại đạt, transaction QA đã rollback. Không gọi provider AI, không để lại dữ liệu QA.");
} finally { await prisma.$disconnect(); }
