import express from "express";
import type { Server } from "node:http";
import { beforeAll, afterAll, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ user: { findUnique: vi.fn(), update: vi.fn() }, store: vi.fn(), remove: vi.fn() }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { user: mocks.user } }));
vi.mock("../src/services/storage.service.js", () => ({ storeImage: mocks.store, deleteStoredImage: mocks.remove }));
vi.mock("../src/config/env.js", () => ({ env: { JWT_SECRET: "test-avatar-secret-at-least-32-characters", JWT_REFRESH_SECRET: "test-avatar-refresh-at-least-32-characters", JWT_EXPIRES_IN: "15m", JWT_REFRESH_EXPIRES_IN: "7d" } }));
import { authRouter } from "../src/routes/auth.routes.js";
import { usersRouter } from "../src/routes/users.routes.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
import { signAccessToken } from "../src/utils/jwt.js";
let server: Server, base: string;
beforeAll(async () => {
  const app = express(); app.use(express.json()); app.use("/auth", authRouter); app.use("/users", usersRouter); app.use(errorHandler);
  server = app.listen(0, "127.0.0.1"); await new Promise<void>(resolve => server.once("listening", resolve));
  const address = server.address(); if (!address || typeof address === "string") throw new Error("Không mở được test server"); base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())); });
beforeEach(() => {
  vi.resetAllMocks();
  mocks.user.findUnique.mockImplementation(async ({ where }) => where.id === "missing" ? null : ({ id: where.id, fullName: "Tài khoản thử", status: where.id === "locked" ? "LOCKED" : "ACTIVE", tokenVersion: 0, role: { code: where.id === "admin" ? "ADMIN" : where.id === "customer" ? "CUSTOMER" : "STAFF", name: "Vai trò" } }));
  mocks.user.update.mockImplementation(async ({ where, data }) => ({ id: where.id, ...data }));
  mocks.store.mockResolvedValue({ url: "/uploads/avatar-test.png" }); mocks.remove.mockResolvedValue(undefined);
});
const form = (type = "image/png", size = 3) => { const data = new FormData(); data.set("avatar", new Blob([new Uint8Array(size)], { type }), "avatar.png"); return data; };
const call = (path: string, user = "staff", body?: FormData, method = "POST") => fetch(base + path, { method, headers: user ? { Authorization: `Bearer ${signAccessToken(user, user === "admin" ? "ADMIN" : user === "customer" ? "CUSTOMER" : "STAFF")}` } : {}, body });
it.each(["admin", "staff"])("%s tự lưu ảnh từ thiết bị và nhận hồ sơ an toàn", async user => {
  const response = await call("/auth/avatar", user, form()); expect(response.status).toBe(200);
  expect((await response.json()).data).toMatchObject({ id: user, avatarUrl: "/uploads/avatar-test.png" });
  expect(mocks.user.update.mock.calls[0][0].select).toMatchObject({ avatarUrl: true, fullName: true }); expect(mocks.user.update.mock.calls[0][0].select).not.toHaveProperty("passwordHash");
});
it("không dùng userId giả trong form để sửa ảnh người khác", async () => {
  const data = form(); data.set("userId", "admin"); expect((await call("/auth/avatar", "staff", data)).status).toBe(200);
  expect(mocks.user.update.mock.calls[0][0].where).toEqual({ id: "staff" });
});
it("nhân viên không được sửa hoặc gỡ ảnh người khác trong API Admin", async () => {
  expect((await call("/users/admin/avatar", "staff", form())).status).toBe(403);
  expect((await call("/users/admin/avatar", "staff", undefined, "DELETE")).status).toBe(403); expect(mocks.store).not.toHaveBeenCalled();
});
it("Admin quản lý ảnh nhân viên và gỡ về ảnh mặc định", async () => {
  expect((await call("/users/staff/avatar", "admin", form())).status).toBe(200);
  expect((await call("/users/staff/avatar", "admin", undefined, "DELETE")).status).toBe(200);
  expect(mocks.user.update.mock.calls.at(-1)![0]).toMatchObject({ where: { id: "staff" }, data: { avatarUrl: null } });
});
it.each(["", "customer", "locked"])("chặn tài khoản không đủ quyền hoặc bị khóa: %s", async user => {
  expect((await call("/auth/avatar", user, form())).status).toBe(user ? 403 : 401); expect(mocks.store).not.toHaveBeenCalled();
});
it("không tải ảnh cho tài khoản khách hàng hoặc tài khoản không tồn tại", async () => {
  expect((await call("/users/customer/avatar", "admin", form())).status).toBe(403);
  expect((await call("/users/missing/avatar", "admin", form())).status).toBe(404); expect(mocks.store).not.toHaveBeenCalled();
});
it.each([{ type: "image/heic", size: 3, status: 415 }, { type: "image/png", size: 8 * 1024 * 1024 + 1, status: 413 }, { type: "image/png", size: 0, status: 422 }])("chặn ảnh $type/$size", async ({ type, size, status }) => {
  expect((await call("/auth/avatar", "staff", form(type, size))).status).toBe(status); expect(mocks.store).not.toHaveBeenCalled();
});
it("không chọn file thì báo lỗi, không ghi đè ảnh cũ", async () => {
  expect((await call("/auth/avatar", "staff", new FormData())).status).toBe(422); expect(mocks.user.update).not.toHaveBeenCalled();
});
it("gỡ ảnh của mình và hồ sơ đăng nhập vẫn trả avatarUrl", async () => {
  expect((await call("/auth/avatar", "staff", undefined, "DELETE")).status).toBe(200);
  expect((await call("/auth/me", "staff", undefined, "GET")).status).toBe(200);
  expect(mocks.user.findUnique.mock.calls.at(-1)![0].select).toMatchObject({ avatarUrl: true });
});
it("lỗi ghi hồ sơ thì dọn ảnh mới, không báo thành công", async () => {
  mocks.user.update.mockRejectedValue(new Error("QA ghi hồ sơ thất bại")); const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  try { expect((await call("/auth/avatar", "staff", form())).status).toBe(500); expect(mocks.remove).toHaveBeenCalledWith("/uploads/avatar-test.png"); } finally { log.mockRestore(); }
});
