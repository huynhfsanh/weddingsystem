import assert from "node:assert/strict";
// Kiểm tra tri thức/runtime bằng danh mục thật, không gọi AI và không lưu hội thoại.
process.env.OPENAI_API_KEY = "";
const { prisma } = await import("../dist/config/prisma.js");
const { chatbotExamples } = await import("../dist/domain/chatbot-examples.js");
const { answerChatMessage } = await import("../dist/services/chatbot.service.js");
const markers = { MENU_SEARCH: /tìm thấy/, CASH: /phiếu thu/, DEPOSIT: /%/, FINAL_PAYMENT: /hư hại được duyệt/, INCLUSIONS: /không mất thêm phí/, MENU_CHANGE: /không phụ thu/, SIGNING: /ký trong khung/, DOWNLOAD: /Tải PDF/, PAYMENT_DELAY: /Không chuyển lại ngay/, BOOKING_RULES: /tối đa 3 tiệc/, DIETARY: /không thể bảo đảm an toàn dị ứng/ };
let count = 0;
try {
  for (const group of chatbotExamples) for (const question of group.questions) {
    const a = await answerChatMessage(question, []);
    assert.equal(a.mode, "DATABASE", `Sai nhánh ${group.topic}`); assert.ok(a.content.length > 10);
    if (markers[group.topic]) assert.match(a.content, markers[group.topic]);
    assert.ok(!a.content.startsWith("Mình có thể hỗ trợ gói cưới, thực đơn, lịch, hợp đồng và thanh toán."), `Còn trả chung chung ${group.topic}`);
    count++;
  }
  console.log(`Đạt ${count} câu / ${chatbotExamples.length} nhóm với MySQL thật; không gọi AI, không lưu hội thoại hay sửa dữ liệu.`);
} finally { await prisma.$disconnect(); }
