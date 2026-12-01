import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import express from "express";
import type { Server } from "node:http";
import jwt from "jsonwebtoken";
const database = vi.hoisted(() => ({ user: { findUnique: vi.fn(), findFirst: vi.fn() }, staffAssignment: { findMany: vi.fn() }, bankTransaction: { findMany: vi.fn() }, refreshToken: { findUnique: vi.fn(), updateMany: vi.fn(), create: vi.fn() }, weddingContract: { findUnique: vi.fn() }, notification: { create: vi.fn() }, auditLog: { create: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { ...database, $transaction: (fn: (db: typeof database) => unknown) => fn(database) } }));
vi.mock("../src/config/env.js", () => ({ env: { JWT_SECRET: "test-access-secret-at-least-32-characters", JWT_REFRESH_SECRET: "test-refresh-secret-at-least-32-characters", JWT_EXPIRES_IN: "15m", JWT_REFRESH_EXPIRES_IN: "7d", CLIENT_URL: "http://localhost:5173", CASSO_WEBHOOK_SECRET: "test-casso-secret", CASSO_WEBHOOK_VERSION: "legacy", NODE_ENV: "test" } }));
vi.mock("../src/services/contract.service.js", () => ({ createContract: vi.fn() }));
import { createContract } from "../src/services/contract.service.js";
import { authRouter } from "../src/routes/auth.routes.js";
import { attendanceRouter } from "../src/routes/attendance.routes.js";
import { paymentsRouter } from "../src/routes/payments.routes.js";
import { contractsRouter } from "../src/routes/contracts.routes.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
import { signAccessToken, signRefreshToken } from "../src/utils/jwt.js";
let server: Server; let base: string;
beforeAll(async () => {
  const app = express(); app.use(express.json()); app.use("/auth", authRouter); app.use("/attendance", attendanceRouter); app.use("/payments", paymentsRouter); app.use("/contracts", contractsRouter); app.use(errorHandler);
  server = app.listen(0, "127.0.0.1"); await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address(); if (!address || typeof address === "string") throw new Error("Không mở được HTTP test server"); base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); });
beforeEach(() => { vi.clearAllMocks(); database.staffAssignment.findMany.mockResolvedValue([]); database.bankTransaction.findMany.mockResolvedValue([]); database.user.findUnique.mockImplementation(async ({ where }) => ({ status: "ACTIVE", role: { code: where.id } })); });
const call = (path: string, role?: "ADMIN" | "STAFF" | "CUSTOMER", method = "GET", body?: unknown) => fetch(`${base}${path}`, { method, headers: { ...(role ? { Authorization: `Bearer ${signAccessToken(role, role)}` } : {}), "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
describe("HTTP xác thực và phân quyền", () => {
  it("chưa đăng nhập trả 401; Customer bị cấm chấm công", async () => {
    expect((await call("/attendance?month=11&year=2026")).status).toBe(401);
    expect((await call("/attendance?month=11&year=2026", "CUSTOMER")).status).toBe(403);
  });
  it("Staff không thể dùng staffId để xem người khác", async () => {
    expect((await call("/attendance?month=11&year=2026&staffId=another-user", "STAFF")).status).toBe(200);
    expect(database.staffAssignment.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ staffId: "STAFF" }) }));
  });
  it("Staff không được review; Admin không được giả Staff gửi", async () => {
    expect((await call("/attendance/shift/review", "STAFF", "POST", { status: "APPROVED" })).status).toBe(403);
    expect((await call("/attendance/shift/submit", "ADMIN", "POST", {})).status).toBe(403);
  });
  it("chặn tháng sai và lọc NONE phía database", async () => {
    expect((await call("/attendance?month=13&year=2026", "ADMIN")).status).toBe(422);
    expect((await call("/attendance?month=11&year=2026&status=NONE", "ADMIN")).status).toBe(200);
    expect(database.staffAssignment.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ attendance: { is: null } }) }));
  });
  it("chặn token hết hạn và tài khoản đã khóa", async () => {
    const token = jwt.sign({ sub: "STAFF", role: "STAFF", type: "access" }, "test-access-secret-at-least-32-characters", { expiresIn: -1 });
    expect((await fetch(`${base}/attendance?month=11&year=2026`, { headers: { Authorization: `Bearer ${token}` } })).status).toBe(401);
    database.user.findUnique.mockResolvedValue({ status: "LOCKED", role: { code: "STAFF" } });
    expect((await call("/attendance?month=11&year=2026", "STAFF")).status).toBe(403);
  });
  it("chỉ Admin được xem lịch sử ngân hàng", async () => {
    expect((await call("/payments/transactions", "STAFF")).status).toBe(403);
    expect((await call("/payments/transactions", "CUSTOMER")).status).toBe(403);
    expect((await call("/payments/transactions", "ADMIN")).status).toBe(200);
  });
  it("webhook sai xác thực trả 401 trước truy vấn database", async () => {
    expect((await call("/payments/casso/webhook", undefined, "POST", { error: 0, data: [] })).status).toBe(401);
    expect(database.staffAssignment.findMany).not.toHaveBeenCalled(); expect(database.bankTransaction.findMany).not.toHaveBeenCalled();
  });
  it("Admin chưa đủ cọc hoặc chưa ký không được đổi DEPOSITED", async () => {
    database.weddingContract.findUnique.mockResolvedValue({ id: "c1", status: "PENDING_DEPOSIT", signature: {}, paidAmount: 20, depositAmount: 100 });
    expect((await call("/contracts/c1/status", "ADMIN", "PATCH", { status: "DEPOSITED" })).status).toBe(409);
    database.weddingContract.findUnique.mockResolvedValue({ id: "c1", status: "PENDING_DEPOSIT", signature: null, paidAmount: 100, depositAmount: 100 });
    expect((await call("/contracts/c1/status", "ADMIN", "PATCH", { status: "DEPOSITED" })).status).toBe(409);
  });
  it("Staff không được đổi trạng thái hợp đồng", async () => {
    expect((await call("/contracts/c1/status", "STAFF", "PATCH", { status: "DEPOSITED" })).status).toBe(403);
  });
  it("refresh chỉ tạo token mới sau khi claim được token cũ", async () => {
    const token = signRefreshToken("STAFF");
    database.refreshToken.findUnique.mockResolvedValue({ id: "refresh-1", userId: "STAFF", revokedAt: null, expiresAt: new Date(Date.now() + 60_000), user: { status: "ACTIVE", role: { code: "STAFF" } } });
    database.refreshToken.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    expect((await call("/auth/refresh", undefined, "POST", { refreshToken: token })).status).toBe(200);
    expect((await call("/auth/refresh", undefined, "POST", { refreshToken: token })).status).toBe(401);
    expect(database.refreshToken.create).toHaveBeenCalledOnce();
  });
  it("refresh token có sub khác chủ bản ghi bị chặn", async () => {
    database.refreshToken.findUnique.mockResolvedValue({ id: "refresh-1", userId: "OTHER", revokedAt: null, expiresAt: new Date(Date.now() + 60_000), user: { status: "ACTIVE", role: { code: "STAFF" } } });
    expect((await call("/auth/refresh", undefined, "POST", { refreshToken: signRefreshToken("STAFF") })).status).toBe(401);
    expect(database.refreshToken.updateMany).not.toHaveBeenCalled();
  });

  it("tạo hợp đồng nhận số điện thoại 2312344332 và datetime-local hợp lệ", async () => {
    database.user.findFirst.mockResolvedValue({ id: "CUSTOMER" });
    vi.mocked(createContract).mockResolvedValue({ id: "new-contract" } as any);
    const body = { packageId: "package-1", menuComboId: "menu-1", tableCount: 20, setupDate: "2099-12-19T08:00", eventDate: "2099-12-20T10:00", hostName: "Nguyễn Văn An", hostPhone: "2312344332", address: "Điện Bàn Bắc, Đà Nẵng" };
    const response = await call("/contracts", "CUSTOMER", "POST", body);
    expect(response.status).toBe(201);
    expect(createContract).toHaveBeenCalledWith("CUSTOMER", expect.objectContaining({ hostPhone: "2312344332", setupDate: new Date("2099-12-19T01:00:00Z"), eventDate: new Date("2099-12-20T03:00:00Z") }));
  });
  it("HTTP 422 chỉ rõ địa chỉ hoặc ngày sai bằng tiếng Việt", async () => {
    const body = { packageId: "package-1", menuComboId: "menu-1", tableCount: 20, setupDate: "2099-12-19T08:00", eventDate: "2099-02-30T08:00", hostName: "Nguyễn Văn An", hostPhone: "2312344332", address: "abc" };
    const response = await call("/contracts", "CUSTOMER", "POST", body);
    expect(response.status).toBe(422); const data = await response.json();
    expect(data.details.fieldErrors.address[0]).toBe("Địa chỉ tổ chức phải có ít nhất 5 ký tự.");
    expect(data.details.fieldErrors.eventDate[0]).toContain("Ngày giờ không hợp lệ");
    expect(data.details.fieldErrors.hostPhone).toBeUndefined();
    expect(createContract).not.toHaveBeenCalled();
  });

  it("access token cũ bị thu hồi khi tokenVersion đổi; token mới vẫn dùng được", async () => {
    database.user.findUnique.mockResolvedValue({ status: "ACTIVE", tokenVersion: 2, role: { code: "STAFF" } });
    expect((await call("/attendance?month=11&year=2026", "STAFF")).status).toBe(401);
    const response = await fetch(`${base}/attendance?month=11&year=2026`, { headers: { Authorization: `Bearer ${signAccessToken("STAFF", "STAFF", 2)}` } });
    expect(response.status).toBe(200);
  });

});

it("Customer và Staff không tự xác nhận tiền mặt", async () => {
  for (const role of ["CUSTOMER", "STAFF"] as const) expect((await call("/payments/p1/cash", role, "POST", { receivedAmount: 100, receiptNumber: "PT-TEST", note: "Đã nhận tiền mặt" })).status).toBe(403);
});
