import assert from "node:assert/strict";
process.env.OPENAI_API_KEY = "";
const { prisma } = await import("../dist/config/prisma.js");
const { answerChatMessage } = await import("../dist/services/chatbot.service.js");
const { extractDishQuery, searchMenuDishes } = await import("../dist/domain/chatbot-menu-search.js");
try {
  const menus = await prisma.menuCombo.findMany({ where: { isActive: true }, include: { dishes: { where: { isActive: true } } } });
  for (const question of ["Menu có món gà không?", "Thực đơn nào có tôm?", "Menu có gà hay tôm không?", "Có combo nào có cả gà và tôm không?"]) {
    const expected = searchMenuDishes(menus, extractDishQuery(question));
    const a = await answerChatMessage(question, []); assert.equal(a.mode, "DATABASE");
    for (const { menu, dishes } of expected.slice(0, 5)) { assert.ok(a.content.includes(menu.name)); for (const dish of dishes) assert.ok(a.content.includes(dish.name)); }
    if (!expected.length) assert.match(a.content, /Chưa tìm thấy/);
    assert.ok(a.media.every((image) => expected.slice(0, 5).some((m) => m.dishes.some((d) => d.imageUrl === image.url))));
    assert.doesNotMatch(a.content, /Dự toán|Ngân sách dự kiến/);
    console.log(`Đạt tìm món theo database: ${expected.length} combo phù hợp; gửi ${a.media.length} ảnh đúng món có sẵn.`);
  }
} finally { await prisma.$disconnect(); }
