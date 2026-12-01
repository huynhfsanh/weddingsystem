import express from "express";
import type { Server } from "node:http";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ chatbotConversation: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() }, chatbotMessage: { findFirst: vi.fn(), create: vi.fn() }, chatbotFaq: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() } }));
const answer = vi.hoisted(() => vi.fn());
vi.mock("../src/config/prisma.js", () => ({ prisma: db }));
vi.mock("../src/services/chatbot.service.js", () => ({ answerChatMessage: answer }));
vi.mock("../src/middlewares/auth.js", () => ({
  authenticate: (req: any, res: any, next: any) => { const id = req.headers["x-test-user"]; if (!id) return res.status(401).json({ success: false }); req.auth = { userId: id, role: req.headers["x-test-role"] || "CUSTOMER" }; next(); },
  authorize: (...roles: string[]) => (req: any, res: any, next: any) => roles.includes(req.auth.role) ? next() : res.status(403).json({ success: false }),
}));
import { chatbotRouter } from "../src/routes/chatbot.routes.js";
import { faqsRouter } from "../src/routes/faqs.routes.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
let server: Server; let base: string;
let messages: any[];
const requestId = "31e061e7-75d8-4c1f-8b3e-04a2d3f46f0f";
beforeAll(async () => { const app = express(); app.use(express.json()); app.use("/chatbot", chatbotRouter); app.use("/faq", faqsRouter); app.use(errorHandler); server = app.listen(0, "127.0.0.1"); await new Promise<void>((resolve) => server.once("listening", resolve)); const address = server.address(); if (!address || typeof address === "string") throw new Error("Không mở được HTTP test server"); base = `http://127.0.0.1:${address.port}`; });
afterAll(async () => { await new Promise<void>((resolve) => server.close(() => resolve())); });
beforeEach(() => {
  vi.resetAllMocks(); messages = [];
  db.chatbotConversation.findFirst.mockImplementation(async ({ where }) => where.userId === "owner" && where.id === "mine" ? { id: "mine", messages: [...messages].reverse() } : null);
  db.chatbotMessage.findFirst.mockImplementation(async ({ where }) => messages.find((m) => m.conversationId === where.conversationId && m.clientRequestId === where.clientRequestId && m.role === where.role) ?? null);
  db.chatbotMessage.create.mockImplementation(async ({ data }) => { const row = { ...data, id: `message-${messages.length}` }; messages.push(row); return row; });
  db.chatbotFaq.findMany.mockResolvedValue([]);
  db.chatbotFaq.findUnique.mockResolvedValue({ id: "faq", question: "Đổi ngày", answer: "Nội dung cũ", keywords: "đổi ngày", source: "Quy định 01", effectiveFrom: new Date("2026-01-01"), effectiveUntil: null, approvedAt: new Date(), isActive: true });
  db.chatbotFaq.update.mockImplementation(async ({ data }) => data);
  db.chatbotFaq.create.mockImplementation(async ({ data }) => data);
  answer.mockResolvedValue({ content: "Trả lời theo dữ liệu", media: [], mode: "DATABASE" });
});
const call = (path: string, method = "GET", body?: unknown, user = "owner", role = "CUSTOMER") => fetch(`${base}${path}`, { method, headers: { "Content-Type": "application/json", ...(user ? { "x-test-user": user, "x-test-role": role } : {}) }, body: body ? JSON.stringify(body) : undefined });
describe("HTTP chatbot: sở hữu hội thoại và gửi lại", () => {
  it("không đăng nhập không đọc hội thoại", async () => { expect((await call("/chatbot/conversations/mine", "GET", undefined, "")).status).toBe(401); expect(db.chatbotConversation.findFirst).not.toHaveBeenCalled(); });
  it.each(["GET", "POST", "DELETE"])("%s hội thoại người khác bị chặn trước khi gọi AI", async (method) => { const path = `/chatbot/conversations/mine${method === "POST" ? "/messages" : ""}`; const response = await call(path, method, method === "POST" ? { message: "Hỏi thử" } : undefined, "other"); expect(response.status).toBe(404); expect(answer).not.toHaveBeenCalled(); expect(db.chatbotMessage.create).not.toHaveBeenCalled(); expect(db.chatbotConversation.delete).not.toHaveBeenCalled(); });
  it("chỉ lấy lịch sử giới hạn của chính chủ", async () => { expect((await call("/chatbot/conversations/mine")).status).toBe(200); expect(db.chatbotConversation.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "mine", userId: "owner" }, include: { messages: { where: { createdAt: { gte: expect.any(Date) } }, orderBy: { createdAt: "desc" }, take: 40 } } })); });
  it("gửi lại cùng UUID chỉ lưu một cặp tin và gọi xử lý một lần", async () => { const body = { message: "Tư vấn gói cưới 20 bàn", requestId }; expect((await call("/chatbot/conversations/mine/messages", "POST", body)).status).toBe(201); expect((await call("/chatbot/conversations/mine/messages", "POST", body)).status).toBe(200); expect(messages.map((m) => m.role)).toEqual(["USER", "ASSISTANT"]); expect(answer).toHaveBeenCalledTimes(1); expect(answer.mock.calls[0]![2]).toBe("owner"); });
  it("UUID không được dùng cho câu hỏi khác", async () => { messages.push({ conversationId: "mine", clientRequestId: requestId, role: "USER", content: "Câu ban đầu" }); expect((await call("/chatbot/conversations/mine/messages", "POST", { message: "Câu khác", requestId })).status).toBe(409); expect(answer).not.toHaveBeenCalled(); });
  it("lỗi lần trước vẫn gửi lại được, không lưu trùng câu khách", async () => { messages.push({ conversationId: "mine", clientRequestId: requestId, role: "USER", content: "Câu hỏi" }); expect((await call("/chatbot/conversations/mine/messages", "POST", { message: "Câu hỏi", requestId })).status).toBe(201); expect(messages.filter((m) => m.role === "USER")).toHaveLength(1); expect(answer.mock.calls[0]![1]).toEqual([]); });
  it("chặn câu vượt giới hạn trước xử lý", async () => { expect((await call("/chatbot/conversations/mine/messages", "POST", { message: "a".repeat(2001) })).status).toBe(422); expect(answer).not.toHaveBeenCalled(); });
});
describe("HTTP FAQ: chỉ Admin duyệt và chỉ công bố nội dung hợp lệ", () => {
  const body = { question: "Chính sách đổi ngày", answer: "Liên hệ để kiểm tra lịch mới", keywords: "đổi ngày", source: "Quy định 01", effectiveFrom: "2026-01-01T00:00:00+07:00", approved: true };
  it("Customer không tạo/sửa FAQ", async () => { expect((await call("/faq", "POST", body)).status).toBe(403); expect((await call("/faq/faq", "PATCH", body)).status).toBe(403); expect(db.chatbotFaq.create).not.toHaveBeenCalled(); });
  it("công khai chỉ đọc bản đã duyệt, có nguồn và trong hạn", async () => { expect((await call("/faq", "GET", undefined, "")).status).toBe(200); expect(db.chatbotFaq.findMany.mock.calls[0]![0].where).toEqual({ isActive: true, approvedAt: { not: null }, source: { not: null }, effectiveFrom: { lte: expect.any(Date) }, OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: expect.any(Date) } }] }); });
  it("duyệt bắt buộc nguồn/ngày hiệu lực", async () => { expect((await call("/faq", "POST", { ...body, source: null }, "admin", "ADMIN")).status).toBe(422); expect((await call("/faq", "POST", { ...body, effectiveFrom: null }, "admin", "ADMIN")).status).toBe(422); expect(db.chatbotFaq.create).not.toHaveBeenCalled(); });
  it("chặn khoảng hiệu lực đảo ngược", async () => { expect((await call("/faq", "POST", { ...body, effectiveUntil: "2025-01-01" }, "admin", "ADMIN")).status).toBe(422); });
  it("duyệt ghi ngày duyệt do server cấp", async () => { expect((await call("/faq", "POST", body, "admin", "ADMIN")).status).toBe(201); expect(db.chatbotFaq.create.mock.calls[0]![0].data).toMatchObject({ approvedAt: expect.any(Date), source: "Quy định 01", effectiveFrom: expect.any(Date) }); });
  it("sửa nội dung mà không duyệt lại thì thu hồi duyệt", async () => { expect((await call("/faq/faq", "PATCH", { answer: "Câu trả lời mới" }, "admin", "ADMIN")).status).toBe(200); expect(db.chatbotFaq.update.mock.calls[0]![0].data).toMatchObject({ answer: "Câu trả lời mới", approvedAt: null }); });
});
