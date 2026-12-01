import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import express from "express";
import type { Server } from "node:http";
const mock = vi.hoisted(() => ({
  db: { user: { findUnique: vi.fn() }, weddingContract: { findUnique: vi.fn() }, contractPayment: { findFirst: vi.fn(), create: vi.fn(), findUnique: vi.fn(), findUniqueOrThrow: vi.fn() }, auditLog: { create: vi.fn() } },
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
  payment = { id: "pay-1", transactionCode: "PAY-1", type: "DEPOSIT", expectedAmount: 100, receivedAmount: 0, status: "PENDING", metadata: { payos: { checkoutUrl: "https://pay.example.test/1" } }, contract: { customerId: "CUSTOMER", status: "PENDING_DEPOSIT", signature: {}, customer: {} } };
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
