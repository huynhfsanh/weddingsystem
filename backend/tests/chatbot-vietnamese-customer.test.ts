import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ packages: vi.fn(), menus: vi.fn(), catalogs: vi.fn(), contracts: vi.fn(), faqs: vi.fn(), capacity: vi.fn(), ai: vi.fn() }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { weddingPackage: { findMany: mock.packages }, menuCombo: { findMany: mock.menus }, catalogItem: { findMany: mock.catalogs }, weddingContract: { findMany: mock.contracts }, chatbotFaq: { findMany: mock.faqs } } }));
vi.mock("../src/config/env.js", () => ({ env: { BUSINESS_NAME: "Green Wedding", BUSINESS_PHONE: "0900000000", BUSINESS_EMAIL: "test@example.test", BUSINESS_ADDRESS: "Đà Nẵng", DEFAULT_DEPOSIT_RATE: 50, OPENAI_MODEL: "test-model" } }));
vi.mock("../src/config/openai.js", () => ({ openai: {} }));
vi.mock("../src/config/ai-advice.js", () => ({ generateAdvice: mock.ai }));
vi.mock("../src/services/capacity.service.js", () => ({ checkCapacity: mock.capacity }));
import { answerChatMessage } from "../src/services/chatbot.service.js";
import { extractNeeds } from "../src/domain/chatbot-context.js";
import { vietnameseCustomerExamples, vietnameseCustomerConversations } from "../src/domain/chatbot-customer-examples.js";
import { matchChatbotExample } from "../src/domain/chatbot-examples.js";
import { vietnamDateKey } from "../src/domain/vietnam-time.js";
const packages = [
  { name: "Gói Tiết kiệm", style: "Tối giản", basePrice: 10000, standardTables: 15 },
  { name: "Gói Truyền thống", style: "Truyền thống", basePrice: 20000, standardTables: 20 },
  { name: "Gói Rustic", style: "Rustic", basePrice: 30000, standardTables: 20 },
  { name: "Gói Hiện đại", style: "Hiện đại", basePrice: 40000, standardTables: 25 },
  { name: "Gói VIP", style: "Sang trọng", basePrice: 50000, standardTables: 30 },
].map((p, i) => ({ ...p, id: String(i), description: "Dịch vụ tiệc cưới", imageUrl: `https://example.test/package-${i}.jpg`, packageItems: [] }));
const menus = [
  { name: "Thực đơn 1", groupName: "Bộ 1", dishes: [{ name: "Bò né", imageUrl: "https://example.test/beef.jpg" }, { name: "Tôm hấp", imageUrl: "https://example.test/shrimp.jpg" }] },
  { name: "Thực đơn 2", groupName: "Bộ 1", dishes: [{ name: "Gà nướng", imageUrl: "https://example.test/chicken.jpg" }, { name: "Cá hấp", imageUrl: "https://example.test/fish.jpg" }] },
  { name: "Thực đơn 3", groupName: "Bộ 1", dishes: [{ name: "Gà bó xôi", imageUrl: "https://example.test/chicken-rice.jpg" }, { name: "Tôm hấp", imageUrl: "https://example.test/shrimp.jpg" }, { name: "Vịt quay", imageUrl: "https://example.test/duck.jpg" }] },
].map(m => ({ ...m, pricePerTable: 999999 }));
const catalogs = { packages: packages.map(p => p.name), menus: menus.map(m => m.name), dishes: menus.flatMap(m => m.dishes.map(d => d.name)), optionalItems: [] };
const context = [{ role: "USER", content: "Chọn Gói Hiện đại 20 bàn, ngày 20/12/2026, menu có bò" }];
beforeEach(() => {
  vi.resetAllMocks(); vi.setSystemTime(new Date("2026-12-06T10:00:00Z"));
  mock.packages.mockResolvedValue(packages); mock.menus.mockResolvedValue(menus); mock.catalogs.mockResolvedValue([]); mock.faqs.mockResolvedValue([]);
  mock.contracts.mockResolvedValue([]); mock.capacity.mockResolvedValue({ available: true, accepted: 1, remaining: 2, maximum: 3 });
  mock.ai.mockResolvedValue("Nội dung dự phòng");
});
afterEach(() => vi.useRealTimers());
const expected: Record<string, RegExp> = {
  PACKAGE: /Gói|ngân sách|Ngân sách/, PRICE_BASIS: /giá niêm yết|Giá niêm yết/, COMPARE: /Gói Tiết kiệm/, CHEAPER: /thấp hơn|lựa chọn|giữ nhu cầu/,
  MENU_SEARCH: /combo|Thực đơn/, MENU: /Thực đơn 3/, MENU_CHANGE: /phụ thu|combo|Cá hấp/,
  DIETARY: /không thể bảo đảm an toàn dị ứng/, AVAILABILITY: /Ngày 2026-12-|DD\/MM\/YYYY/,
  LOOK_ONLY: /chưa đặt hoặc giữ chỗ/, EXTRA_POLICY: /Chưa có chính sách đã duyệt/,
  PROCESS: /Các bước:/, SIGNING: /ký trong khung/, DOWNLOAD: /Tải PDF/,
  DEPOSIT: /cọc 50%/, CASH: /phiếu thu/, PAYMENT_DELAY: /Không chuyển lại ngay/,
  TRANSFER_HELP: /giữ biên lai/, QR_ERROR: /không chuyển lại ngay/, OVERPAYMENT: /phần dư/,
  FINAL_PAYMENT: /chi phí hư hại được duyệt/, RESCHEDULE: /Chưa có chính sách đã duyệt/,
  CANCEL_POLICY: /Chưa có chính sách đã duyệt/, BOOKING_RULES: /tối đa 3 tiệc/, CONTACT: /0900000000/,
};
it.each(vietnameseCustomerExamples.flatMap(group => group.questions.map(question => ({ topic: group.topic, question }))))("cách hỏi khách Việt $topic: $question", async ({ topic, question }) => {
  expect(matchChatbotExample(question)?.topic).toBe(topic);
  const answer = await answerChatMessage(question, context);
  expect(answer.mode).toBe("DATABASE");
  expect(answer.content).toMatch(expected[topic]!);
  expect(mock.ai).not.toHaveBeenCalled();
  if (["SIGNING", "DOWNLOAD", "CASH", "TRANSFER_HELP", "QR_ERROR", "OVERPAYMENT", "LOOK_ONLY"].includes(topic)) expect(answer.content).not.toContain("Dự toán");
});

it("hội thoại 1: giữ gói và 100 bàn, thêm tôm vào bò, hỏi tổng không mất điều kiện", async () => {
  const history: Array<{ role: string; content: string }> = [];
  const turns = vietnameseCustomerConversations[0].turns;
  for (const [index, question] of turns.entries()) {
    const answer = await answerChatMessage(question, history);
    history.push({ role: "USER", content: question }, { role: "ASSISTANT", content: answer.content });
    if (index === 1 || index === 4) {
      expect(answer.content).toContain("Gói Tiết kiệm"); expect(answer.content).toContain("Dự toán 100 bàn: gói 66.667 VNĐ");
      expect(answer.content).not.toMatch(/Gói Truyền thống|Gói Rustic|Gói Hiện đại —/);
    }
    if (index === 3 || index === 4) { expect(answer.content).toContain("Bò né"); expect(answer.content).toContain("Tôm hấp"); expect(answer.content).not.toContain("Gà bó xôi"); }
  }
  expect(extractNeeds(history, catalogs)).toMatchObject({ packageName: "Gói Tiết kiệm", tableCount: 100, dishQuery: { terms: ["bò", "tôm"], all: true } });
});

it("hội thoại 2: đổi gói, giữ 30 bàn, tránh bò và gửi đúng ảnh gà/cá", async () => {
  const history: Array<{ role: string; content: string }> = [];
  for (const [index, question] of vietnameseCustomerConversations[1].turns.entries()) {
    const answer = await answerChatMessage(question, history);
    history.push({ role: "USER", content: question }, { role: "ASSISTANT", content: answer.content });
    if (index === 1 || index === 2) { expect(answer.content).toContain("Gói Tiết kiệm"); expect(answer.content).toContain("Dự toán 30 bàn"); expect(answer.content).not.toContain("Gói Truyền thống —"); }
    if (index >= 3) { expect(answer.media.length).toBeGreaterThan(0); expect(answer.media.map(m => m.url)).not.toContain("https://example.test/beef.jpg"); expect(answer.content).toContain("không thể bảo đảm an toàn dị ứng"); }
  }
  expect(extractNeeds(history, catalogs)).toMatchObject({ packageName: "Gói Tiết kiệm", tableCount: 30, dishQuery: { terms: ["gà", "cá"], all: false, excludedTerms: ["bò"] } });
});

it("hội thoại 3: hỏi lịch, nêu 50 bàn nhưng chưa đặt; bước tiếp theo không tự giữ chỗ", async () => {
  const history: Array<{ role: string; content: string }> = [];
  for (const [index, question] of vietnameseCustomerConversations[2].turns.entries()) {
    const answer = await answerChatMessage(question, history);
    history.push({ role: "USER", content: question }, { role: "ASSISTANT", content: answer.content });
    if (index < 2) expect(answer.content).toContain("Ngày 2026-12-20");
    if (index === 2) expect(answer.content).toContain("chưa đặt hoặc giữ chỗ");
    if (index === 3) expect(answer.content).toContain("Các bước:");
  }
  expect(extractNeeds(history, catalogs)).toMatchObject({ eventDate: "2026-12-20", tableCount: 50 });
});

it("hôm sau lấy đúng ngày tiếp theo từ hội thoại, không tự đổi năm", async () => {
  await answerChatMessage("Hôm đó kín rồi thì hôm sau còn không?", context);
  expect(vietnamDateKey(mock.capacity.mock.calls[0]![0])).toBe("2026-12-21");
});

it("ngân sách cả tiệc không bị nhân thêm số bàn; giá mỗi bàn được nhân đúng", () => {
  expect(extractNeeds([{ role: "USER", content: "Khoảng 2 triệu một bàn, 30 bàn thì tổng hết nhiêu?" }], catalogs)).toMatchObject({ budget: 60000000, tableCount: 30 });
  expect(extractNeeds([{ role: "USER", content: "Ngân sách cả tiệc 100 triệu, chứ không phải một bàn nha." }], catalogs).budget).toBe(100000000);
});
