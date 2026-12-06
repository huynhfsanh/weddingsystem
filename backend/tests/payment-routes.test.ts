import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import express from "express";
import type { Server } from "node:http";
const mock = vi.hoisted(() => ({
  db: { user: { findUnique: vi.fn() }, weddingContract: { findUnique: vi.fn() }, contractPayment: { findFirst: vi.fn(), create: vi.fn(), update: vi.fn(), findUnique: vi.fn(), findUniqueOrThrow: vi.fn() }, auditLog: { create: vi.fn() } },
  provider: { paymentRequests: { create: vi.fn(), get: vi.fn() } }, transfer: vi.fn(),
}));
vi.mock("../src/config/prisma.js", () => ({ prisma: { ...mock.db, $transaction: (fn: any) => fn(mock.db) } }));
vi.mock("../src/config/payos.js", () => ({ payosEnabled: true, getPayOS: () => mock.provider }));
vi.mock("../src/services/payment.service.js", () => ({ applyTransfer: mock.transfer, quarantineReference: vi.fn() }));
vi.mock("../src/config/env.js", () => ({ env: { CLIENT_URL: "http://localhost:5173", NODE_ENV: "test", JWT_SECRET: "test-access-secret-at-least-32-characters", JWT_REFRESH_SECRET: "test-refresh-secret-at-least-32-characters", JWT_EXPIRES_IN: "15m", JWT_REFRESH_EXPIRES_IN: "7d" } }));
import { paymentsRouter, contractPaymentsRouter } from "../src/routes/payments.routes.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
import { signAccessToken } from "../src/utils/jwt.js";
let server: Server; let base: string; let payment: any;
beforeAll(async () => {
  const app = express(); app.use(express.json()); app.use("/contracts/:id/payments", contractPaymentsRouter); app.use(paymentsRouter); app.use(errorHandler);
  server = app.listen(0, "127.0.0.1"); await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address(); if (!address || typeof address === "string") throw new Error("Không mở được test server"); base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); });
beforeEach(() => {
  vi.resetAllMocks();
  payment = { id: "pay-1", contractId: "c1", transferContent: "GWTEST", transactionCode: "PAY-1", type: "DEPOSIT", expectedAmount: 100, receivedAmount: 0, status: "PENDING", metadata: { payos: { checkoutUrl: "https://pay.example.test/1" } }, contract: { customerId: "CUSTOMER", status: "PENDING_DEPOSIT", signature: {}, customer: { fullName: "Khách kiểm thử", email: "customer@example.test" } } };
  mock.db.user.findUnique.mockImplementation(async ({ where }) => ({ status: "ACTIVE", role: { code: where.id } }));
  mock.db.contractPayment.findUnique.mockImplementation(async () => payment);
  mock.db.contractPayment.findUniqueOrThrow.mockImplementation(async () => payment);
  mock.db.weddingContract.findUnique.mockResolvedValue({ id: "c1", customerId: "CUSTOMER", status: "DEPOSITED", totalAmount: 200, depositAmount: 100, paidAmount: 100, remainingAmount: 100 });
  mock.db.contractPayment.findFirst.mockResolvedValue(null);
  mock.db.contractPayment.create.mockImplementation(async ({ data }) => ({ id: "remaining-1", ...data }));
});
const post = (path: string, role: "CUSTOMER" | "ADMIN" = "CUSTOMER", body = {}) => fetch(base + path, { method: "POST", headers: { Authorization: `Bearer ${signAccessToken(role, role)}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
it.each(["CANCELLED", "REJECTED", "COMPLETED"])("không mở lại liên kết thanh toán của hợp đồng %s", async (status) => {
  payment.contract.status = status;
  expect((await post("/pay-1/payos-link")).status).toBe(409);
  expect(mock.provider.paymentRequests.create).not.toHaveBeenCalled();
});
it("lỗi kết nối payOS khi đồng bộ trả 502 có thông báo dễ hiểu", async () => {
  mock.provider.paymentRequests.get.mockRejectedValue(new Error("provider offline"));
  const response = await post("/pay-1/payos-sync"); expect(response.status).toBe(502);
  expect((await response.json()).message).toContain("payOS");
});
it("giao dịch cần đối soát không được trả synchronized=true", async () => {
  mock.provider.paymentRequests.get.mockResolvedValue({ amountPaid: 100, transactions: [{ reference: "bank-1", amount: 100 }] });
  mock.transfer.mockResolvedValue({ credited: false, duplicate: false, transaction: { requiresReview: true } });
  const response = await post("/pay-1/payos-sync"); expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ synchronized: false, requiresReview: true });
});
it("provider báo đã nhận nhưng chưa có chi tiết giao dịch thì không báo đồng bộ xong", async () => {
  mock.provider.paymentRequests.get.mockResolvedValue({ amountPaid: 100, transactions: [] });
  const response = await post("/pay-1/payos-sync"); expect((await response.json()).synchronized).toBe(false);
});
it("Admin xác nhận tiền dư đã ghi nhận không bị báo lỗi sau commit", async () => {
  payment.status = "OVERPAID"; payment.receivedAmount = 150;
  mock.transfer.mockResolvedValue({ credited: true, duplicate: false, transaction: { requiresReview: true, reviewReason: "Chuyển dư cần đối soát." } });
  expect((await post("/pay-1/confirm", "ADMIN", { receivedAmount: 150, reference: "bank-1" })).status).toBe(200);
});
it("Admin nhận tiền mặt có số phiếu, người thu và ghi chú", async () => {
  mock.transfer.mockResolvedValue({ credited: true, duplicate: false, transaction: { requiresReview: false, provider: "cash", providerReference: "cash:PT-2026-001" } });
  const response = await post("/pay-1/cash", "ADMIN", { receivedAmount: 100, receiptNumber: "PT-2026-001", note: "Đã nhận trực tiếp tại văn phòng" });
  expect(response.status).toBe(200);
  expect(mock.transfer).toHaveBeenCalledWith(expect.objectContaining({ provider: "cash", paymentId: "pay-1", actorId: "ADMIN", amount: 100, reference: "PT-2026-001", payload: expect.objectContaining({ paymentMethod: "CASH", receivedBy: "ADMIN" }) }));
});
it("thiếu số phiếu hoặc ghi chú thì không ghi nhận tiền mặt", async () => { expect((await post("/pay-1/cash", "ADMIN", { receivedAmount: 100 })).status).toBe(422); expect(mock.transfer).not.toHaveBeenCalled(); });
it("khách đủ cọc tạo khoản còn lại đúng số nợ, chưa đủ cọc bị chặn", async () => {
  expect((await post("/contracts/c1/payments", "CUSTOMER", { type: "REMAINING" })).status).toBe(201);
  expect(mock.db.contractPayment.create.mock.calls[0]![0].data).toMatchObject({ type: "REMAINING", expectedAmount: 100, contractId: "c1" });
  mock.db.weddingContract.findUnique.mockResolvedValue({ id: "c1", customerId: "CUSTOMER", status: "PENDING_DEPOSIT", depositAmount: 100, paidAmount: 50, remainingAmount: 150 });
  expect((await post("/contracts/c1/payments", "CUSTOMER", { type: "REMAINING" })).status).toBe(409);
  expect(mock.db.contractPayment.create).toHaveBeenCalledTimes(1);
});
it("chỉ Admin được mở khoản thu nợ tiền mặt sau khi tiệc hoàn thành", async () => {
  mock.db.weddingContract.findUnique.mockResolvedValue({ id: "c1", customerId: "CUSTOMER", status: "COMPLETED", depositAmount: 100, paidAmount: 100, remainingAmount: 100 });
  expect((await post("/contracts/c1/payments", "CUSTOMER", { type: "REMAINING" })).status).toBe(409);
  expect((await post("/contracts/c1/payments", "ADMIN", { type: "REMAINING" })).status).toBe(201);
});
it("khoản đã đủ tiền vẫn đồng bộ được giao dịch đến muộn", async () => {
  payment.status = "SUCCESS"; payment.receivedAmount = 100;
  mock.provider.paymentRequests.get.mockResolvedValue({ amountPaid: 120, transactions: [{ reference: "late-1", amount: 20 }] });
  mock.transfer.mockResolvedValue({ credited: true, duplicate: false, transaction: { requiresReview: true } });
  await post("/pay-1/payos-sync");
  expect(mock.transfer).toHaveBeenCalledWith(expect.objectContaining({ reference: "late-1", amount: 20 }));
});

it.each(["231", "423"])("khôi phục đơn đã có khi payOS trả mã %s, không tạo đơn khác", async (code) => {
  payment.metadata = {}; payment.contractId = "c1"; payment.transferContent = "GWTEST";
  mock.provider.paymentRequests.create.mockRejectedValue(Object.assign(new Error("provider failure"), { code }));
  mock.provider.paymentRequests.get.mockImplementation(async (orderCode: number) => ({ id: "verified-link-1", orderCode, amount: 100, amountPaid: 0, amountRemaining: 100, status: "PENDING" }));
  const response = await post("/pay-1/payos-link");
  expect(response.status).toBe(200);
  expect((await response.json()).data).toMatchObject({ recovered: true, checkoutUrl: "https://pay.payos.vn/web/verified-link-1", status: "PENDING" });
  expect(mock.provider.paymentRequests.create).toHaveBeenCalledTimes(1);
  expect(mock.provider.paymentRequests.get.mock.calls[0]![0]).toBe(mock.provider.paymentRequests.create.mock.calls[0]![0].orderCode);
  expect(mock.db.contractPayment.update).toHaveBeenCalledWith(expect.objectContaining({ data: { metadata: expect.objectContaining({ payos: expect.objectContaining({ recovered: true }) }) } }));
  expect(mock.transfer).not.toHaveBeenCalled();
});

it("payOS 423 không đọc lại được đơn trả thông báo VietQR Pro, không lưu link giả", async () => {
  payment.metadata = {};
  mock.provider.paymentRequests.create.mockRejectedValue(Object.assign(new Error("provider failure"), { code: "423" }));
  mock.provider.paymentRequests.get.mockRejectedValue(Object.assign(new Error("missing"), { code: "101" }));
  const response = await post("/pay-1/payos-link");
  expect(response.status).toBe(503);
  expect((await response.json()).message).toContain("VietQR Pro");
  expect(mock.db.contractPayment.update).not.toHaveBeenCalled();
  expect(mock.transfer).not.toHaveBeenCalled();
});

it.each([
  { orderCode: 1, amount: 100, amountRemaining: 100, status: "PENDING" },
  { amount: 999, amountRemaining: 100, status: "PENDING" },
  { amount: 100, amountRemaining: 100, status: "CANCELLED" },
  { amount: 100, amountRemaining: 100, status: "FAILED" },
  { amount: 100, amountRemaining: 100, status: "EXPIRED" },
])("không dùng đơn khôi phục sai mã, sai số tiền hoặc đã đóng: %j", async (override) => {
  payment.metadata = {};
  mock.provider.paymentRequests.create.mockRejectedValue(Object.assign(new Error("duplicate"), { code: "231" }));
  mock.provider.paymentRequests.get.mockImplementation(async (orderCode: number) => ({ id: "verified-link-1", orderCode, amount: 100, amountRemaining: 100, status: "PENDING", ...override }));
  const response = await post("/pay-1/payos-link");
  expect([409, 502]).toContain(response.status);
  expect(mock.db.contractPayment.update).not.toHaveBeenCalled();
  expect(mock.transfer).not.toHaveBeenCalled();
});

it("không đưa link thu quá công nợ khi khách đã nộp một phần qua kênh khác", async () => {
  payment.metadata = {}; payment.receivedAmount = 50; payment.status = "PARTIAL";
  mock.provider.paymentRequests.create.mockRejectedValue(Object.assign(new Error("duplicate"), { code: "231" }));
  mock.provider.paymentRequests.get.mockImplementation(async (orderCode: number) => ({ id: "verified-link-1", orderCode, amount: 100, amountRemaining: 100, status: "PENDING" }));
  expect((await post("/pay-1/payos-link")).status).toBe(409);
  expect(mock.db.contractPayment.update).not.toHaveBeenCalled();
});

it("khôi phục đơn PAID chỉ trả link để kiểm tra, không tự ghi nhận tiền", async () => {
  payment.metadata = {};
  mock.provider.paymentRequests.create.mockRejectedValue(Object.assign(new Error("duplicate"), { code: "231" }));
  mock.provider.paymentRequests.get.mockImplementation(async (orderCode: number) => ({ id: "verified-link-1", orderCode, amount: 100, amountRemaining: 0, status: "PAID" }));
  const response = await post("/pay-1/payos-link");
  expect(response.status).toBe(200);
  expect((await response.json()).data.status).toBe("PAID");
  expect(mock.transfer).not.toHaveBeenCalled();
});

it("tạo QR thành công lưu dữ liệu payOS và không gọi khôi phục", async () => {
  payment.metadata = {};
  mock.provider.paymentRequests.create.mockImplementation(async (request) => ({ ...request, bin: "970422", accountNumber: "test-account", accountName: "TEST", paymentLinkId: "verified-link-1", checkoutUrl: "https://pay.payos.vn/web/verified-link-1", qrCode: "verified-qr", status: "PENDING" }));
  const response = await post("/pay-1/payos-link");
  expect(response.status).toBe(200);
  expect((await response.json()).data.qrCode).toBe("verified-qr");
  expect(mock.db.contractPayment.update).toHaveBeenCalledTimes(1);
  expect(mock.provider.paymentRequests.get).not.toHaveBeenCalled();
});

it("không biến lỗi mạng thành giao dịch đã thu", async () => {
  payment.metadata = {};
  mock.provider.paymentRequests.create.mockRejectedValue(Object.assign(new Error("timeout"), { name: "ConnectionTimeoutError" }));
  mock.provider.paymentRequests.get.mockRejectedValue(new Error("offline"));
  expect((await post("/pay-1/payos-link")).status).toBe(502);
  expect(mock.db.contractPayment.update).not.toHaveBeenCalled();
  expect(mock.transfer).not.toHaveBeenCalled();
});
