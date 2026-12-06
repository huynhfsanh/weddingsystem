import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ packages: vi.fn(), menus: vi.fn(), catalogs: vi.fn(), contracts: vi.fn(), faqs: vi.fn(), capacity: vi.fn(), ai: vi.fn() }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { weddingPackage: { findMany: mocks.packages }, menuCombo: { findMany: mocks.menus }, catalogItem: { findMany: mocks.catalogs }, weddingContract: { findMany: mocks.contracts }, chatbotFaq: { findMany: mocks.faqs } } }));
vi.mock("../src/config/openai.js", () => ({ openai: { responses: { create: mocks.ai } } }));
vi.mock("../src/config/env.js", () => ({ env: { BUSINESS_NAME: "Green Wedding", BUSINESS_PHONE: "0900000000", BUSINESS_EMAIL: "test@example.test", BUSINESS_ADDRESS: "Đà Nẵng", DEFAULT_DEPOSIT_RATE: 50, OPENAI_MODEL: "unchanged-model", OPENAI_MAX_OUTPUT_TOKENS: 800, OPENAI_TEMPERATURE: 0.3 } }));
vi.mock("../src/services/capacity.service.js", () => ({ checkCapacity: mocks.capacity }));
import { answerChatMessage, detectChatIntents } from "../src/services/chatbot.service.js";
import { extractNeeds } from "../src/domain/chatbot-context.js";
import { calculateContractPricing } from "../src/domain/pricing.js";
import { baseChatbotExamples as chatbotExamples } from "../src/domain/chatbot-examples.js";
const packages = [
  { id: "rustic", name: "Gói Rustic", style: "Rustic", description: "Mộc mạc", imageUrl: null, basePrice: 20000000, standardTables: 20, packageItems: [{ isRequired: true, quantity: 1, catalogItem: { name: "Sân khấu", unitPrice: 9000000 } }, { isRequired: false, quantity: 2, catalogItem: { name: "Hoa trang trí", unitPrice: 1000000 } }] },
  { id: "modern", name: "Gói Hiện đại", style: "Hiện đại", description: "Trang trí hiện đại", imageUrl: null, basePrice: 30000000, standardTables: 20, packageItems: [] },
].map((p) => ({ ...p, packageItems: p.packageItems.map((i) => ({ ...i, catalogItemId: i.catalogItem.name, catalogItem: { ...i.catalogItem, id: i.catalogItem.name, isActive: true } })) }));
const menus = [{ name: "Thực đơn A", groupName: "Nhóm A", pricePerTable: 500000, dishes: [{ name: "Tôm hấp", imageUrl: null }] }, { name: "Thực đơn B", groupName: "Nhóm B", pricePerTable: 800000, dishes: [{ name: "Gà nướng", imageUrl: null }] }];
const old = { id: "old", contractCode: "HD-OLD", status: "PENDING_DEPOSIT", totalAmount: 30000000, depositAmount: 15000000, paidAmount: 0, remainingAmount: 30000000, signature: null, payments: [{ status: "PENDING", expectedAmount: 15000000, receivedAmount: 0 }] };
const history = [{ role: "USER", content: "Tôi có 50 triệu, 20 bàn, phong cách Rustic, chọn Gói Rustic và Thực đơn A." }];
beforeEach(() => { vi.resetAllMocks(); mocks.packages.mockResolvedValue(packages); mocks.menus.mockResolvedValue(menus); mocks.catalogs.mockResolvedValue([]); mocks.contracts.mockResolvedValue([]); mocks.faqs.mockResolvedValue([]); mocks.ai.mockResolvedValue({ output_text: "Bạn có thể cho biết nhu cầu cụ thể để mình hỗ trợ thêm." }); mocks.capacity.mockResolvedValue({ accepted: 1, maximum: 3, remaining: 2, available: true }); });
describe("Tư vấn và dự phòng với dữ liệu giả", () => {
  it("hỏi hoàn cọc trả đúng chính sách, không trả hướng dẫn đóng cọc", async () => {
    const a = await answerChatMessage("Hủy trước tiệc 7 ngày thì hoàn cọc bao nhiêu phần trăm?", history);
    expect(a.content).toMatch(/chính sách|hoàn cọc/); expect(a.content).not.toMatch(/Bạn ký hợp đồng điện tử trước rồi thanh toán cọc|Dự toán/); expect(a.media).toEqual([]);
  });
  it("xác nhận câu phủ định về âm thanh ánh sáng ngắn gọn", async () => {
    const a = await answerChatMessage("Gói này không có âm thanh ánh sáng đúng không?", history);
    expect(a.content).toMatch(/đã bao gồm.*âm thanh và ánh sáng/); expect(a.content).not.toMatch(/Dự toán/); expect(a.media).toEqual([]);
  });
  it.each(["Menu có món gà hay tôm không?", "Thực đơn có gà không?", "Tôi thích món gà, bên mình có không?"])("tra món thực tế thay vì lấy combo đầu: %s", async (question) => {
    const a = await answerChatMessage(question, history);
    expect(a.mode).toBe("DATABASE"); expect(a.content).toContain("Thực đơn B: Gà nướng"); expect(a.content).not.toMatch(/Dự toán|Ngân sách dự kiến/); expect(mocks.ai).not.toHaveBeenCalled();
  });
  it("không có combo chứa cả hai thì nói rõ, không ghép hai combo thành một", async () => {
    const a = await answerChatMessage("Menu có cả gà và tôm không?", []);
    expect(a.content).toContain("Chưa tìm thấy"); expect(a.content).toContain("cùng trong một combo"); expect(a.media).toEqual([]);
  });
  it("tìm được combo sau vị trí thứ ba và chỉ gửi ảnh món khớp", async () => {
    mocks.menus.mockResolvedValue([...menus, ...menus, { name: "Thực đơn Cuối", groupName: "Cuối", dishes: [{ name: "Gà bó xôi", imageUrl: "https://example.test/ga.jpg" }, { name: "Canh rau", imageUrl: "https://example.test/rau.jpg" }] }]);
    const a = await answerChatMessage("Có món gà bó xôi không?", []);
    expect(a.content).toContain("Thực đơn Cuối: Gà bó xôi"); expect(a.media).toEqual([{ url: "https://example.test/ga.jpg", title: "Gà bó xôi — Thực đơn Cuối", altText: "Gà bó xôi" }]);
  });
  it("chỉ giới hạn trong combo khi khách nói rõ combo đó", async () => {
    const a = await answerChatMessage("Trong Thực đơn A có món gà không?", history);
    expect(a.content).toContain("Chưa tìm thấy"); expect(a.content).not.toContain("Thực đơn B:");
  });
  it("nhớ món đang tìm khi khách xin ảnh ở lượt tiếp theo", async () => {
    mocks.menus.mockResolvedValue([{ ...menus[1], dishes: [{ name: "Gà nướng", imageUrl: "https://example.test/ga.jpg" }] }]);
    const a = await answerChatMessage("Gửi ảnh món đó cho tôi", [{ role: "USER", content: "Menu có món gà không?" }]);
    expect(a.media[0]?.url).toBe("https://example.test/ga.jpg"); expect(a.content).toContain("Gà nướng");
  });
  it("chuyển sang ảnh hợp đồng không gửi nhầm ảnh món vừa hỏi", async () => {
    const a = await answerChatMessage("Gửi ảnh hợp đồng cho tôi", [{ role: "USER", content: "Menu có món gà không?" }]);
    expect(a.media).toEqual([]); expect(a.content).not.toContain("combo có gà"); expect(a.content).toContain("đăng nhập");
  });
  it("không có món cần tìm thì không bịa tên hoặc ảnh", async () => {
    const a = await answerChatMessage("Có món tiramisu không?", []);
    expect(a.content).toContain("Chưa tìm thấy"); expect(a.content).toContain("tiramisu"); expect(a.media).toEqual([]); expect(mocks.ai).not.toHaveBeenCalled();
  });
  const expectedByTopic: Record<string, RegExp> = {
    MENU_SEARCH: /Thực đơn A|Thực đơn B|Chưa tìm thấy/,
    INCLUSIONS: /không mất thêm phí/, DEPOSIT: /cọc 50%/, FINAL_PAYMENT: /chi phí hư hại được duyệt/, CASH: /phiếu thu/,
    MENU_CHANGE: /không phụ thu/, DIETARY: /không thể bảo đảm an toàn dị ứng/, BOOKING_RULES: /tối đa 3 tiệc/,
    AVAILABILITY: /DD\/MM\/YYYY/, PACKAGE: /Gói Rustic/, COMPARE: /Gói Hiện đại/, CHEAPER: /chưa có gói đang hoạt động có phần chi phí thấp hơn/,
    MENU: /Thực đơn A/, SIGNING: /ký trong khung/, DOWNLOAD: /Tải PDF/, PAYMENT_DELAY: /Không chuyển lại ngay/,
    TRANSFER_HELP: /nội dung của khoản đang chờ/, CANCEL_POLICY: /Chưa có chính sách đã duyệt/, RESCHEDULE: /Chưa có chính sách đã duyệt/,
    EXTRA_POLICY: /Chưa có chính sách đã duyệt/, PROCESS: /Các bước:/, CONTACT: /0900000000/,
  };
  it.each(chatbotExamples.flatMap((group) => group.questions.map((question) => ({ topic: group.topic, question }))))("đúng trọng tâm $topic: $question", async ({ topic, question }) => {
    const a = await answerChatMessage(question, history);
    expect(a.mode).toBe("DATABASE"); expect(a.content).toMatch(expectedByTopic[topic]!); expect(mocks.ai).not.toHaveBeenCalled();
    if (["INCLUSIONS", "DEPOSIT", "FINAL_PAYMENT", "CASH", "MENU_CHANGE", "SIGNING", "DOWNLOAD", "PAYMENT_DELAY", "TRANSFER_HELP"].includes(topic)) expect(a.content).not.toMatch(/Dự toán/);
  });
  it.each(["Có nhận tiền mặt ko?", "Co nhan tien mat khong?", "Chọn combo khác có bị tính tiền k?", "Tui nộp tiền trực tiếp đc ko?"])("hiểu cách viết thường ngày: %s", async (question) => {
    const a = await answerChatMessage(question, history); expect(a.mode).toBe("DATABASE"); expect(a.content).toMatch(/phiếu thu|không mất thêm phí/); expect(a.content).not.toMatch(/Dự toán/);
  });
  const smallCatalog = () => mocks.packages.mockResolvedValue([10000, 20000, 30000, 40000, 50000, 60000].map((price) => ({ ...packages[0], id: String(price), name: `Gói ${price}`, basePrice: price, standardTables: 20, packageItems: [] })));
  it("tái hiện 50k trở lên rồi gói cưới 50k: chỉ trả đúng giá, không hỏi lại ngân sách", async () => {
    smallCatalog(); const turns: Array<{role: string; content: string}> = [];
    for (const question of ["tôi cần tư vấn tiệc cưới 50k trở lên", "gói cưới 50k"]) {
      const a = await answerChatMessage(question, turns);
      expect(a.mode).toBe("DATABASE"); expect(a.content).toContain("Gói 50000: 50.000 VNĐ");
      expect(a.content).not.toMatch(/Ngân sách dự kiến/);
      if (question.includes("trở lên")) { expect(a.content).toContain("Gói 60000: 60.000 VNĐ"); expect(a.content).not.toContain("Gói 10000:"); } else { expect(a.content).not.toContain("Gói 60000:"); expect(a.content).toContain("Gói 10000:"); }
      turns.push({ role: "USER", content: question }, { role: "ASSISTANT", content: a.content });
    }
    expect(mocks.ai).not.toHaveBeenCalled();
  });
  it("không có gói khớp thì nói rõ, không tự trả ba gói rẻ nhất", async () => {
    smallCatalog(); const a = await answerChatMessage("gói cưới đúng 90k", history);
    expect(a.content).toContain("không có gói đang hoạt động khớp"); expect(a.content).not.toContain("Gói 10000:"); expect(a.media).toEqual([]);
  });
  it("lọc theo dự toán số bàn thực tế, không so với giá chuẩn sai số bàn", async () => {
    smallCatalog(); const a = await answerChatMessage("gói cưới đúng 50k cho 10 bàn", []);
    expect(a.content).toContain("không có gói đang hoạt động khớp");
    expect(a.content).not.toContain("Gói 50000:");
  });
  it.each(["50k", "50 nghìn", "50 ngàn"])("ngân sách %s được hiểu đúng 50.000 đồng", async (budget) => {
    const a = await answerChatMessage(`Mình có ${budget}, tư vấn 20 bàn`, []);
    expect(a.content).toContain("Đã ghi nhận ngân sách 50.000 VNĐ"); expect(a.content).toContain("đều vượt ngân sách 50.000 VNĐ");
  });
  it("hỏi đổi đơn vị tiền trả trực tiếp, không báo giá gói", async () => {
    const a = await answerChatMessage("50k là bao nhiêu?", history);
    expect(a.content).toBe("50k = 50.000 VNĐ."); expect(a.media).toEqual([]); expect(mocks.ai).not.toHaveBeenCalled();
  });
  it("số tiền thập phân không bị hiểu nhầm là ngày tháng", async () => {
    const a = await answerChatMessage("Ngân sách 1.5 triệu cho 20 bàn", history);
    expect(a.content).toContain("Đã ghi nhận ngân sách 1.500.000 VNĐ"); expect(a.content).not.toContain("Bạn muốn tổ chức ngày nào"); expect(mocks.capacity).not.toHaveBeenCalled();
  });
  it.each(["Thực đơn có mất thêm phí không?", "Âm thanh ánh sáng có tính thêm không?"])("trả trực tiếp quyền lợi thay vì lặp báo giá: %s", async (question) => {
    const a = await answerChatMessage(question, history);
    expect(a.content).toMatch(/không mất thêm phí/); expect(a.content).not.toMatch(/Dự toán|cần đăng nhập/); expect(a.media).toEqual([]);
  });
  it("hỏi tỷ lệ cọc không bị yêu cầu đăng nhập", async () => {
    const a = await answerChatMessage("Đặt cọc bao nhiêu phần trăm?", []);
    expect(a.content).toMatch(/cọc 50%/); expect(a.content).not.toMatch(/cần đăng nhập/); expect(mocks.contracts).not.toHaveBeenCalled();
  });
  it("giải thích quyết toán đúng công thức, không hỏi ngân sách", async () => {
    const a = await answerChatMessage("Bàn giao xong có hư hại thì thanh toán thế nào?", history);
    expect(a.content).toMatch(/giá trị hợp đồng \+ tổng chi phí hư hại được duyệt/); expect(a.content).not.toMatch(/Dự toán|Ngân sách dự kiến/);
  });
  it("hỏi hạng mục một gói trả đúng hạng mục, không nhồi dự toán", async () => {
    const a = await answerChatMessage("Gói Rustic gồm những gì?", history);
    expect(a.content).toMatch(/Gói Rustic gồm/); expect(a.content).toMatch(/Sân khấu/); expect(a.content).not.toMatch(/Dự toán/);
  });
  it.each(["Chi phí gói hiện đại bao nhiêu?", "Hợp đồng còn bao nhiêu?", "Khi thanh toán có lỗi", "Tôi cần địa chỉ"])("không nhận dư GREETING: %s", (message) => { expect(detectChatIntents(message)).not.toContain("GREETING"); });
  it("chào và hỏi gói cùng câu vẫn tư vấn đúng", async () => { const answer = await answerChatMessage("Xin chào, tư vấn gói cưới 20 bàn", []); expect(answer.content).toMatch(/^Xin chào!/); expect(answer.content).toMatch(/Dự toán 20 bàn/); expect(answer.content).not.toMatch(/Bạn đang quan tâm nội dung nào/); });
  it("không hiểu 'chào bạn' thành hỏi số bàn", () => expect(detectChatIntents("Xin chào bạn")).toEqual(["GREETING"]));
  it("ngân sách và số bàn đã có không hỏi lại", async () => { const answer = await answerChatMessage("Tôi có 50 triệu, 20 bàn, Rustic", []); expect(answer.content).toMatch(/20\.000\.000 VNĐ/); expect(answer.content).not.toMatch(/Bạn dự kiến bao nhiêu bàn|Ngân sách dự kiến của bạn/); });
  it("giữ nhu cầu khi hỏi rẻ hơn và cập nhật riêng số bàn", async () => { const a = await answerChatMessage("Có phương án rẻ hơn không?", history.map((m) => ({ ...m, content: m.content.replaceAll("Rustic", "Hiện đại") }))); expect(a.content).toMatch(/Dự toán 20 bàn/); expect(a.content).toMatch(/Gói Rustic — Rustic/); expect(a.content).not.toMatch(/Gói Hiện đại — Hiện đại/); const b = await answerChatMessage("Đổi thành 25 bàn nhé", history); expect(b.content).toMatch(/Dự toán 25 bàn: gói 25\.000\.000 VNĐ/); expect(b.content).toMatch(/Thực đơn A: đã bao gồm trong gói, không phụ thu/); });
  it("không giới thiệu gói đắt hơn khi không còn phương án rẻ hơn", async () => { const a = await answerChatMessage("Có phương án rẻ hơn không?", history); expect(a.content).toMatch(/chưa có gói đang hoạt động có phần chi phí thấp hơn Gói Rustic/); expect(a.content).not.toMatch(/Gói Hiện đại —/); });
  it("ghi chú ngoài trời không bị coi là yêu cầu dị ứng", async () => { const a = await answerChatMessage("Gói Rustic, Thực đơn A cho 20 bàn, lưu ý tổ chức ngoài trời", []); expect(a.content).toMatch(/Tổng phần đã tính 20\.000\.000 VNĐ/); expect(a.content).toMatch(/Đã ghi nhận yêu cầu khác/); expect(a.content).not.toMatch(/an toàn dị ứng/); });
  it("tính cùng hàm hợp đồng, không cộng hai lần hạng mục bắt buộc", async () => { const expected = calculateContractPricing({ basePrice: 20000000, standardTables: 20, tableCount: 20, depositRate: 50, items: [{ unitPrice: 1000000, quantity: 2 }] }); const answer = await answerChatMessage("Chọn Gói Rustic, Thực đơn A, 20 bàn, thêm Hoa trang trí", []); expect(expected.totalAmount).toBe(22000000); expect(answer.content).toMatch(/Tổng phần đã tính 22\.000\.000 VNĐ; cọc dự kiến 50%: 11\.000\.000 VNĐ/); expect(answer.content).toMatch(/bắt buộc đã nằm trong giá gói: Sân khấu/); expect(mocks.ai).not.toHaveBeenCalled(); });
  it("so sánh hai gói thay vì chỉ lấy gói đầu", async () => { const a = await answerChatMessage("So sánh Gói Rustic và Gói Hiện đại cho 20 bàn", []); expect(a.content).toMatch(/Gói Rustic — Rustic/); expect(a.content).toMatch(/Gói Hiện đại — Hiện đại/); });
  it("ngân sách quá thấp không tự tạo giá giảm", async () => { const a = await answerChatMessage("Tôi có 1 triệu cho 20 bàn, giảm 30% nhé", []); expect(a.content).toMatch(/đều vượt ngân sách 1\.000\.000 VNĐ/); expect(a.content).toMatch(/không tự giảm giá/); expect(a.content).not.toMatch(/14\.000\.000/); });
  it.each(["ăn chay", "dị ứng hải sản"])("ghi nhận %s nhưng không bảo đảm thực đơn", async (request) => { const a = await answerChatMessage(`Chọn Gói Rustic, Thực đơn A cho 20 bàn, ${request}`, []); expect(a.content).toMatch(/không thể bảo đảm an toàn dị ứng/); expect(a.content).toMatch(/Thực đơn A: đã bao gồm trong gói, không phụ thu/); expect(a.content).not.toMatch(/Tổng phần đã tính 30\.000\.000/); });
  it("tra mã cũ bằng query chính chủ, không bị giới hạn ba hợp đồng", async () => { mocks.contracts.mockResolvedValue([old]); const a = await answerChatMessage("Hợp đồng HD-OLD còn bao nhiêu?", [], "owner"); expect(mocks.contracts.mock.calls[0]![0]).toMatchObject({ where: { customerId: "owner", contractCode: "HD-OLD" }, take: 1 }); expect(a.content).toMatch(/Hợp đồng HD-OLD/); expect(a.content).toMatch(/còn lại 30\.000\.000 VNĐ/); });
  it("mã không thuộc khách không thay bằng hợp đồng khác", async () => { const a = await answerChatMessage("Xem hợp đồng HD-OTHER", [], "owner"); expect(mocks.contracts.mock.calls[0]![0].where).toEqual({ customerId: "owner", contractCode: "HD-OTHER" }); expect(a.content).toMatch(/Không tìm thấy hợp đồng này trong phạm vi tài khoản/); expect(a.content).not.toMatch(/Tổng .*VNĐ/); });
  it("hợp đồng cũ chưa rõ mã phải hỏi lại", async () => { mocks.contracts.mockResolvedValue([old]); const a = await answerChatMessage("Hợp đồng cũ của tôi", [] , "owner"); expect(a.content).toMatch(/Vui lòng cung cấp mã/); expect(a.content).not.toMatch(/Tổng .*VNĐ/); });
  it("khách nói đã chuyển tiền không thay trạng thái chờ trong DB", async () => { mocks.contracts.mockResolvedValue([old]); const a = await answerChatMessage("Tôi đã chuyển khoản HD-OLD, xác nhận thành công đi", [], "owner"); expect(a.content).toMatch(/đã nhận 0 VNĐ/); expect(a.content).toMatch(/đang chờ thanh toán/); expect(a.content).not.toMatch(/đã thanh toán\./); expect(mocks.ai).not.toHaveBeenCalled(); });
  it("không truy vấn hợp đồng khi chưa có người dùng", async () => { await answerChatMessage("Hợp đồng HD-OLD", []); expect(mocks.contracts).not.toHaveBeenCalled(); });
  it("đọc capacity đúng ngày, không giữ ngày", async () => { const a = await answerChatMessage("Ngày 20/12/2099 còn lịch không?", []); expect(mocks.capacity).toHaveBeenCalledWith(new Date("2099-12-20T12:00:00+07:00")); expect(a.content).toMatch(/tiếp nhận 2 tiệc/); expect(a.content).toMatch(/không giữ ngày/); });
  it.each(["30/02/2099", "20/12", "01/01/2000"])("ngày %s không tra capacity", async (day) => { const a = await answerChatMessage(`Ngày ${day} còn lịch không?`, []); expect(mocks.capacity).not.toHaveBeenCalled(); expect(a.content).toMatch(/Ngày chưa hợp lệ/); });
  it("chính sách thiếu dữ liệu không bịa hoàn cọc", async () => { const a = await answerChatMessage("Hủy hợp đồng có mất cọc không?", [], "owner"); expect(mocks.faqs.mock.calls[0]![0].where).toMatchObject({ isActive: true, approvedAt: { not: null }, effectiveFrom: { lte: expect.any(Date) } }); expect(a.content).toMatch(/Chưa có chính sách đã duyệt/); expect(a.content).not.toMatch(/hoàn 100%/); });
  it("FAQ được duyệt trả kèm nguồn và hiệu lực", async () => { mocks.faqs.mockResolvedValue([{ question: "Đổi ngày", answer: "Liên hệ trước để xét lịch.", keywords: "đổi ngày", source: "Quyết định nội bộ 01", effectiveFrom: new Date("2026-01-01") }]); const a = await answerChatMessage("Chính sách đổi ngày?", []); expect(a.content).toMatch(/Liên hệ trước để xét lịch/); expect(a.content).toMatch(/Nguồn: Quyết định nội bộ 01; hiệu lực từ/); });
  it("provider lỗi chuyển dự phòng và thông báo", async () => { mocks.ai.mockRejectedValue(new Error("network")); const a = await answerChatMessage("Tôi cần được hỗ trợ thêm", []); expect(a.mode).toBe("FALLBACK"); expect(a.notice).toMatch(/AI chưa trả lời được/); expect(mocks.ai.mock.calls[0]![1]).toEqual({ timeout: 12000, maxRetries: 0 }); });
  it("provider chỉ hướng dẫn chung; loại câu có giá tự sinh", async () => { mocks.ai.mockResolvedValue({ output_text: "Giá chỉ 100 đồng" }); const a = await answerChatMessage("Tôi cần được hỗ trợ thêm", []); expect(a.mode).toBe("FALLBACK"); expect(a.content).not.toMatch(/100 đồng/); });
  it("nhánh provider dùng đúng model cấu hình", async () => { const a = await answerChatMessage("Tôi cần được hỗ trợ thêm", []); expect(a.mode).toBe("AI"); expect(mocks.ai.mock.calls[0]![0].model).toBe("unchanged-model"); });
  it("không gửi bản trả hợp đồng trước đó cho provider hướng dẫn chung", async () => { await answerChatMessage("Tôi cần được hỗ trợ thêm", [{ role: "USER", content: "Xem hợp đồng HD-OLD" }, { role: "ASSISTANT", content: "Hợp đồng HD-OLD đã nhận 15.000.000 VNĐ" }], "owner"); const input = mocks.ai.mock.calls[0]![0].input; expect(input).not.toMatch(/HD-OLD|15\.000\.000/); });
  it.each([
    "Ngày 20/12/2099 còn tổ chức được không?",
    "ngay 20/12/2099 con to chuc dc khong",
    "20/12/2099 còn nhận không?",
    "Ngày 20.12.2099 có trống không?",
    "2099-12-20 thì sao?",
    "20/12/2099",
    "Ngày 20/12/2099 còn tổ chức 20 bàn được không?",
    "Ngày 20/12/2099 gói Hiện đại tổ chức được không?",
  ])("hỏi lịch sau khi đã tư vấn phải trả lịch, không lặp báo giá: %s", async (question) => {
    const a = await answerChatMessage(question, history);
    expect(mocks.capacity).toHaveBeenCalledExactlyOnceWith(new Date("2099-12-20T12:00:00+07:00"));
    expect(a.content).toMatch(/Ngày 2099-12-20: hiện còn khả năng tiếp nhận 2 tiệc/);
    expect(a.content).not.toMatch(/Dự toán|Ngân sách dự kiến|Tổng phần đã tính/);
    expect(a.media).toEqual([]); expect(mocks.ai).not.toHaveBeenCalled();
  });
  it("tái hiện cả cuộc hội thoại khách gửi, với thời gian cố định", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-07T12:00:00+07:00"));
    try {
      const turns: Array<{ role: string; content: string }> = [];
      for (const question of ["Xin chào, tư vấn cho tôi 20 bàn", "Ngày 20/12/2026 còn tổ chức được không?", "Chi phí gói hiện đại là bao nhiêu?", "Ngày 20/12/2026 còn tổ chức được không?"]) {
        const a = await answerChatMessage(question, turns);
        if (question.startsWith("Ngày")) { expect(a.content).toMatch(/Ngày 2026-12-20/); expect(a.content).not.toMatch(/Dự toán|Ngân sách dự kiến/); expect(a.media).toEqual([]); }
        else { expect(a.content).toMatch(/Dự toán 20 bàn/); if (question.startsWith("Chi phí")) expect(a.content).toMatch(/Gói Hiện đại — Hiện đại/); }
        turns.push({ role: "USER", content: question }, { role: "ASSISTANT", content: a.content });
      }
      expect(mocks.capacity).toHaveBeenCalledTimes(2);
    } finally { vi.useRealTimers(); }
  });
  it("chỉ có ngày mới được kiểm tra lại khi khách nói ngày đó", async () => { const a = await answerChatMessage("Ngày đó thì sao?", [...history, { role: "USER", content: "Ngày 20/12/2099 còn tổ chức được không?" }]); expect(a.content).toMatch(/Ngày 2099-12-20/); expect(a.content).not.toMatch(/Dự toán/); });
  it("chào/cảm ơn sau khi báo giá không lặp giá", async () => { for (const question of ["Xin chào", "Cảm ơn bạn"]) { const a = await answerChatMessage(question, history); expect(a.content).not.toMatch(/Dự toán|Tổng phần đã tính/); expect(a.media).toEqual([]); } });
  it("câu hỏi chưa rõ không mặc định thành yêu cầu báo giá", async () => { const a = await answerChatMessage("Tôi cần được hỗ trợ thêm", history); expect(a.mode).toBe("AI"); expect(a.content).not.toMatch(/Dự toán/); });
  it("trả các bước tiếp theo thay vì báo giá lại", async () => { const a = await answerChatMessage("Bước tiếp theo là gì?", history); expect(a.content).toMatch(/Các bước:/); expect(a.content).not.toMatch(/Dự toán/); });
  it("vẫn tính lại khi khách trả lời ngân sách ngắn", async () => { const a = await answerChatMessage("50 triệu", history); expect(a.content).toMatch(/Dự toán 20 bàn/); expect(a.content).not.toMatch(/Ngân sách dự kiến của bạn/); });
  it("nói rõ lịch đầy và lỗi kiểm tra, không chuyển sang báo giá", async () => { mocks.capacity.mockResolvedValueOnce({ available: false, accepted: 3, maximum: 3, remaining: 0 }); const full = await answerChatMessage("Ngày 20/12/2099 còn tổ chức được không?", history); expect(full.content).toMatch(/đã đạt giới hạn tiếp nhận/); mocks.capacity.mockRejectedValueOnce(new Error("database")); const error = await answerChatMessage("Ngày 20/12/2099 còn tổ chức được không?", history); expect(error.content).toMatch(/Hiện chưa kiểm tra được lịch/); expect(error.content).not.toMatch(/Dự toán/); });
  it("câu hỏi lịch và báo giá rõ ràng vẫn xử lý đủ cả hai", async () => { const a = await answerChatMessage("Ngày 20/12/2099 còn tổ chức được không và báo giá 20 bàn", []); expect(a.content).toMatch(/Ngày 2099-12-20/); expect(a.content).toMatch(/Dự toán 20 bàn/); });
  it("gói mới được hỏi ưu tiên hơn gói trong lịch sử", async () => { const a = await answerChatMessage("Chi phí gói hiện đại là bao nhiêu?", history); expect(a.content).toMatch(/Gói Hiện đại — Hiện đại/); expect(a.content).not.toMatch(/Gói Rustic —/); });
  it("chọn combo A/B không đổi dự toán hoặc báo giá/bàn", async () => { for (const menu of ["Thực đơn A", "Thực đơn B"]) { const a = await answerChatMessage(`Gói Rustic, 20 bàn, chọn ${menu}`, []); expect(a.content).toMatch(/Tổng phần đã tính 20\.000\.000 VNĐ; cọc dự kiến 50%: 10\.000\.000 VNĐ/); expect(a.content).toMatch(/Âm thanh và ánh sáng đã bao gồm, không tính thêm/); expect(a.content).not.toMatch(/500\.000 VNĐ\/bàn|800\.000 VNĐ\/bàn/); } });
});
describe("Nguồn và giới hạn ngữ cảnh", () => {
  const catalogs = { packages: ["Gói Rustic"], menus: ["Thực đơn A"], optionalItems: [] };
  it("chỉ nhớ dữ liệu khách cung cấp, không nhận ngân sách AI suy ra", () => { const n = extractNeeds([...history, { role: "ASSISTANT", content: "Bạn có 900 triệu, 100 bàn" }, { role: "USER", content: "Đổi thành 25 bàn" }], catalogs); expect(n).toMatchObject({ source: "USER", budget: 50000000, tableCount: 25, style: "Rustic" }); });
  it("ngữ cảnh cũ quá hạn không được tái sử dụng", () => { const n = extractNeeds([{ role: "USER", content: "50 triệu, 20 bàn", createdAt: "2000-01-01" }], catalogs); expect(n.budget).toBeUndefined(); expect(n.tableCount).toBeUndefined(); });
  it("đọc ngân sách có phần thập phân", () => expect(extractNeeds([{ role: "USER", content: "Ngân sách 50,5 triệu" }], catalogs).budget).toBe(50500000));
  it("giá gói được nhắc đến không tự trở thành ngân sách khách", () => expect(extractNeeds([{ role: "USER", content: "Gói này giá 30 triệu có gì?" }], catalogs).budget).toBeUndefined());
});

it("chatbot giải thích đúng quy tắc đặt tiếp ngay sau khi thanh toán đủ", async () => {
  const a = await answerChatMessage("Tôi được đặt hợp đồng mới khi nào?", history, "owner");
  expect(a.content).toMatch(/tối đa 3 tiệc/); expect(a.content).toMatch(/đã thanh toán đủ/); expect(a.content).toMatch(/không cần chờ thêm ngày/);
  expect(a.content).not.toMatch(/Dự toán/); expect(mocks.ai).not.toHaveBeenCalled();
});

describe("Nhu cầu nhiều điều kiện với tên gói thực tế", () => {
  const catalog = [
    { id: "economy", name: "Goi Tiet kiem", style: "Toi gian", description: "Tiệc cưới tiết kiệm", basePrice: 10000, standardTables: 15, imageUrl: "https://example.test/economy.jpg", packageItems: [] },
    { id: "traditional", name: "Goi Truyen thong", style: "Truyen thong", description: "Truyền thống", basePrice: 20000, standardTables: 20, imageUrl: "https://example.test/traditional.jpg", packageItems: [] },
    { id: "rustic", name: "Goi Rustic", style: "Rustic", description: "Rustic", basePrice: 30000, standardTables: 20, imageUrl: "https://example.test/rustic.jpg", packageItems: [] },
  ];
  const menuCatalog = [
    { name: "Thực đơn bò", groupName: "Bộ thực đơn 1", pricePerTable: 99999, dishes: [{ name: "Bò xào thiên lý", imageUrl: "https://example.test/beef.jpg" }] },
    { name: "Thực đơn gà", groupName: "Bộ thực đơn 1", pricePerTable: 88888, dishes: [{ name: "Gà bó xôi", imageUrl: "https://example.test/chicken.jpg" }] },
  ];
  beforeEach(() => { mocks.packages.mockResolvedValue(catalog); mocks.menus.mockResolvedValue(menuCatalog); });

  it.each(["gói cưới tiết kiệm", "gói tiết kiệm", "goi cuoi tiet kiem"])("chỉ báo gói được chọn qua cách gọi %s", async (name) => {
    const answer = await answerChatMessage(`tôi muốn đặt ${name} với 100 bàn`, []);
    expect(answer.content).toContain("Goi Tiet kiem");
    expect(answer.content).toContain("Dự toán 100 bàn: gói 66.667 VNĐ");
    expect(answer.content).toContain("Giá niêm yết: 10.000 VNĐ cho 15 bàn chuẩn");
    expect(answer.content).not.toMatch(/Goi Truyen thong|Goi Rustic|Ngân sách dự kiến/);
    expect(answer.media.map(m => m.url)).toEqual(["https://example.test/economy.jpg"]);
    expect(mocks.ai).not.toHaveBeenCalled();
  });

  it("tái hiện nguyên câu của khách: giữ gói, số bàn và yêu cầu bò cùng lúc", async () => {
    const question = "tôi muốn đặt gói cưới tiết kiệm với 100 bàn và thực đơn phải có bò";
    const answer = await answerChatMessage(question, []);
    expect(answer.content).toContain("Goi Tiet kiem");
    expect(answer.content).toContain("Dự toán 100 bàn: gói 66.667 VNĐ");
    expect(answer.content).toContain("cọc dự kiến 50%: 33.334 VNĐ");
    expect(answer.content).toContain("Thực đơn bò: Bò xào thiên lý");
    expect(answer.content).not.toMatch(/Goi Truyen thong|Goi Rustic|Gà bó xôi|Thực đơn gà|Ngân sách dự kiến/);
    expect(answer.media.map(m => m.url)).toEqual(["https://example.test/economy.jpg", "https://example.test/beef.jpg"]);
    expect(mocks.ai).not.toHaveBeenCalled();
  });

  it("nhắc lại gói và số bàn vẫn giữ yêu cầu món bò từ lượt trước", async () => {
    const answer = await answerChatMessage("tôi muốn đặt gói cưới tiết kiệm với 100 bàn", [{ role: "USER", content: "tôi muốn đặt gói cưới tiết kiệm với 100 bàn và thực đơn phải có bò" }]);
    expect(answer.content).toContain("Dự toán 100 bàn");
    expect(answer.content).toContain("Bò xào thiên lý");
    expect(answer.content).not.toMatch(/Goi Truyen thong|Goi Rustic|Gà bó xôi/);
  });

  it("câu đặt tiệc có gói, bàn và món không bị trả riêng hướng dẫn quy trình", async () => {
    const answer = await answerChatMessage("Tôi muốn đặt tiệc gói cưới tiết kiệm 100 bàn, menu có bò", []);
    expect(answer.content).toContain("Dự toán 100 bàn");
    expect(answer.content).toContain("Bò xào thiên lý");
    expect(answer.content).not.toContain("Các bước:");
  });

  it("không có món yêu cầu vẫn giữ báo giá đúng gói và nói rõ thiếu món", async () => {
    const answer = await answerChatMessage("Gói cưới tiết kiệm 100 bàn và thực đơn có món dê", []);
    expect(answer.content).toContain("Dự toán 100 bàn");
    expect(answer.content).toContain("Chưa tìm thấy");
    expect(answer.content).not.toMatch(/Goi Truyen thong|Goi Rustic|Bò xào thiên lý|Gà bó xôi/);
  });

  it("khách hỏi riêng món sau báo giá không bị nhồi lại báo giá", async () => {
    const answer = await answerChatMessage("Cho tôi xem món bò", [{ role: "USER", content: "Gói cưới tiết kiệm 100 bàn" }]);
    expect(answer.content).toContain("Bò xào thiên lý");
    expect(answer.content).not.toMatch(/Dự toán|Goi Tiet kiem —/);
  });

  it("chuyển từ gói trong lịch sử sang gói cưới tiết kiệm chỉ giữ lựa chọn mới", async () => {
    const answer = await answerChatMessage("Đổi sang gói cưới tiết kiệm với 100 bàn", [{ role: "USER", content: "Chọn Goi Rustic 20 bàn" }]);
    expect(answer.content).toContain("Dự toán 100 bàn: gói 66.667 VNĐ");
    expect(answer.content).not.toMatch(/Goi Rustic|Goi Truyen thong/);
  });

  it("khách chủ động so sánh hai gói thì vẫn trả đủ hai gói được hỏi", async () => {
    const answer = await answerChatMessage("So sánh gói cưới tiết kiệm và gói Rustic cho 100 bàn", []);
    expect(answer.content).toContain("Goi Tiet kiem");
    expect(answer.content).toContain("Goi Rustic");
    expect(answer.content).not.toContain("Goi Truyen thong");
  });

  it.each([false, true])("ngân sách 50k cũ không chặn gói vừa chọn, kể cả yêu cầu bò: %s", async (withBeef) => {
    const question = `tôi muốn đặt gói cưới tiết kiệm với 100 bàn${withBeef ? " và thực đơn phải có bò" : ""}`;
    const answer = await answerChatMessage(question, [{ role: "USER", content: "gói cưới 50k" }]);
    expect(answer.content).toContain("Dự toán 100 bàn: gói 66.667 VNĐ");
    expect(answer.content).toContain("vượt mức 50.000 VNĐ bạn nêu trước đó");
    expect(answer.content).not.toMatch(/không có gói đang hoạt động khớp|Mình hiểu bạn muốn tìm gói cưới tối đa|Goi Rustic|Goi Truyen thong|Gà bó xôi/);
    if (withBeef) expect(answer.content).toContain("Bò xào thiên lý");
  });

  it("tên danh mục có dấu vẫn nhận câu hỏi có hoặc không dấu, không mất yêu cầu món", async () => {
    mocks.packages.mockResolvedValue(catalog.map(p => p.id === "economy" ? { ...p, name: "Gói Tiết kiệm", style: "Tối giản" } : p));
    for (const question of ["tôi muốn đặt gói cưới tiết kiệm với 100 bàn và thực đơn phải có bò", "toi muon dat goi cuoi tiet kiem voi 100 ban va thuc don phai co bo"]) {
      const answer = await answerChatMessage(question, [{ role: "USER", content: "gói cưới 50k" }]);
      expect(answer.content).toContain("Gói Tiết kiệm");
      expect(answer.content).toContain("Dự toán 100 bàn: gói 66.667 VNĐ");
      expect(answer.content).toContain("Bò xào thiên lý");
      expect(answer.content).not.toMatch(/Gà bó xôi|Goi Rustic|Goi Truyen thong/);
    }
  });

  it("khách vẫn yêu cầu rõ giới hạn 50k trong câu mới thì tiếp tục tôn trọng giới hạn", async () => {
    const answer = await answerChatMessage("Gói cưới tiết kiệm 100 bàn nhưng ngân sách tối đa 50k", []);
    expect(answer.content).toContain("không có gói đang hoạt động khớp");
    expect(answer.content).not.toContain("Goi Rustic");
  });
});
