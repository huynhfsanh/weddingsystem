import express from "express";
import type { Server } from "node:http";
import { beforeAll, afterAll, beforeEach, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ websiteFaq: { findMany: vi.fn(), create: vi.fn(), update: vi.fn() }, chatbotFaq: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), findUnique: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: db }));
vi.mock("../src/middlewares/auth.js", () => ({ authenticate: (req: any, res: any, next: any) => req.headers["x-role"] ? next() : res.sendStatus(401), authorize: () => (req: any, res: any, next: any) => req.headers["x-role"] === "ADMIN" ? next() : res.sendStatus(403) }));
import { websiteFaqsRouter } from "../src/routes/website-faqs.routes.js";
import { faqsRouter } from "../src/routes/faqs.routes.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
let server: Server, base: string;
beforeAll(async () => { const app = express(); app.use(express.json()); app.use("/faqs", websiteFaqsRouter); app.use("/chatbot/faqs", faqsRouter); app.use(errorHandler); server = app.listen(0, "127.0.0.1"); await new Promise<void>(resolve => server.once("listening", resolve)); const address = server.address(); if (!address || typeof address === "string") throw Error("Không mở được test server"); base = `http://127.0.0.1:${address.port}`; });
afterAll(async () => { await new Promise<void>(resolve => server.close(() => resolve())); });
beforeEach(() => { vi.resetAllMocks(); db.websiteFaq.findMany.mockResolvedValue([]); db.chatbotFaq.findMany.mockResolvedValue([]); db.websiteFaq.create.mockImplementation(async ({ data }) => ({ id: "web", ...data })); db.websiteFaq.update.mockImplementation(async ({ data }) => ({ id: "web", ...data })); });
const call = (path: string, method = "GET", body?: unknown, role = "ADMIN") => fetch(base + path, { method, headers: { "Content-Type": "application/json", ...(role ? { "x-role": role } : {}) }, body: body ? JSON.stringify(body) : undefined });
it("trang FAQ chỉ đọc bảng website, không đọc kho chatbot", async () => {
  expect((await call("/faqs", "GET", undefined, "")).status).toBe(200);
  expect(db.websiteFaq.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { isActive: true }, select: { id: true, question: true, answer: true }, orderBy: expect.arrayContaining([{ sortOrder: "asc" }]) })); expect(db.chatbotFaq.findMany).not.toHaveBeenCalled();
});
it("kiến thức chatbot vẫn đọc bảng riêng", async () => { expect((await call("/chatbot/faqs/admin/all")).status).toBe(200); expect(db.chatbotFaq.findMany).toHaveBeenCalledOnce(); expect(db.websiteFaq.findMany).not.toHaveBeenCalled(); });
it("thêm FAQ web không tạo kiến thức chatbot hoặc nhận trường huấn luyện", async () => {
  const response = await call("/faqs", "POST", { question: "Có thanh toán tiền mặt không?", answer: "Có, vui lòng liên hệ nhân viên.", sortOrder: 3, isActive: true, keywords: "tiền mặt", approved: true });
  expect(response.status).toBe(201); expect(db.websiteFaq.create.mock.calls[0][0].data).toEqual({ question: "Có thanh toán tiền mặt không?", answer: "Có, vui lòng liên hệ nhân viên.", sortOrder: 3, isActive: true }); expect(db.chatbotFaq.create).not.toHaveBeenCalled();
});
it("sửa và ẩn FAQ web không ảnh hưởng kho chatbot", async () => {
  expect((await call("/faqs/web", "PATCH", { answer: "Câu trả lời đã sửa." })).status).toBe(200);
  expect(db.websiteFaq.update.mock.calls[0][0].data).toEqual({ answer: "Câu trả lời đã sửa." });
  expect((await call("/faqs/web", "DELETE")).status).toBe(204); expect(db.websiteFaq.update.mock.calls.at(-1)![0].data).toEqual({ isActive: false }); expect(db.chatbotFaq.update).not.toHaveBeenCalled();
});
it.each(["", "STAFF", "CUSTOMER"])("chặn quản lý FAQ web khi không phải Admin: %s", async role => {
  const expected = role ? 403 : 401;
  expect((await call("/faqs/admin/all", "GET", undefined, role)).status).toBe(expected);
  expect((await call("/faqs", "POST", { question: "Câu hỏi thử", answer: "Trả lời thử" }, role)).status).toBe(expected); expect(db.websiteFaq.create).not.toHaveBeenCalled();
});
it("từ chối thứ tự âm hoặc câu trả lời quá ngắn", async () => { expect((await call("/faqs", "POST", { question: "Câu hỏi hợp lệ", answer: "Có", sortOrder: -1 })).status).toBe(422); expect(db.websiteFaq.create).not.toHaveBeenCalled(); });
