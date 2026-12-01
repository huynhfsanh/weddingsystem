import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import express from "express";
import type { Server } from "node:http";
const db = vi.hoisted(() => ({ user: { findUnique: vi.fn() }, dailyCapacity: { findUnique: vi.fn(), upsert: vi.fn() }, weddingContract: { count: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: db }));
vi.mock("../src/config/env.js", () => ({ env: { JWT_SECRET: "test-access-secret-at-least-32-characters", JWT_REFRESH_SECRET: "test-refresh-secret-at-least-32-characters", JWT_EXPIRES_IN: "15m", JWT_REFRESH_EXPIRES_IN: "7d", DEFAULT_CAPACITY_PER_DAY: 3 } }));
import { capacityRouter } from "../src/routes/capacity.routes.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
import { signAccessToken } from "../src/utils/jwt.js";
let server: Server; let base: string;
beforeAll(async () => { const app = express(); app.use(express.json()); app.use(capacityRouter); app.use(errorHandler); server = app.listen(0, "127.0.0.1"); await new Promise<void>((resolve) => server.once("listening", resolve)); const address = server.address(); if (!address || typeof address === "string") throw new Error("Không mở được test server"); base = `http://127.0.0.1:${address.port}`; });
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); });
beforeEach(() => { vi.resetAllMocks(); db.user.findUnique.mockResolvedValue({ status: "ACTIVE", role: { code: "ADMIN" } }); db.dailyCapacity.findUnique.mockResolvedValue(null); db.weddingContract.count.mockResolvedValue(0); });
it.each(["2026-02-30", "2026-13-01", "2026-00-10"])("không tự chuyển ngày không tồn tại %s thành ngày khác", async (date) => {
  expect((await fetch(`${base}/${date}`)).status).toBe(422);
  expect((await fetch(`${base}/${date}`, { method: "PATCH", headers: { Authorization: `Bearer ${signAccessToken("admin-1", "ADMIN")}`, "Content-Type": "application/json" }, body: JSON.stringify({ maxEvents: 3 }) })).status).toBe(404);
  expect(db.dailyCapacity.upsert).not.toHaveBeenCalled(); expect(db.dailyCapacity.findUnique).not.toHaveBeenCalled();
});
it("ngày nhuận hợp lệ và datetime-local lấy đúng ngày Việt Nam", async () => {
  expect((await fetch(`${base}/2028-02-29`)).status).toBe(200);
  expect(db.dailyCapacity.findUnique).not.toHaveBeenCalled();
  expect((await fetch(`${base}/check-availability?date=2028-02-29T00:00`)).status).toBe(200);
  expect(db.weddingContract.count).toHaveBeenLastCalledWith(expect.objectContaining({ where: expect.objectContaining({ eventDate: { gte: new Date("2028-02-28T17:00:00Z"), lt: new Date("2028-02-29T17:00:00Z") } }) }));
});
it("mọi ngày luôn tối đa 3 tiệc, không nhận cấu hình ghi đè từ trước", async () => { db.dailyCapacity.findUnique.mockResolvedValue({ maxEvents: 99 }); db.weddingContract.count.mockResolvedValue(3); const res = await fetch(`${base}/2099-12-20`); expect((await res.json()).data).toMatchObject({ maximum: 3, accepted: 3, remaining: 0, available: false }); });
