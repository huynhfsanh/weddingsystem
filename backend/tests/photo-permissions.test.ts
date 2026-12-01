import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import express from "express";
import type { Server } from "node:http";
const mock = vi.hoisted(() => ({ db: { user: { findUnique: vi.fn() }, staffAssignment: { findUnique: vi.fn(), findUniqueOrThrow: vi.fn() }, assignmentPhoto: { create: vi.fn(), findUnique: vi.fn(), delete: vi.fn() } }, destroy: vi.fn() }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { ...mock.db, $transaction: (fn: any) => fn(mock.db) } }));
vi.mock("../src/config/env.js", () => ({ env: { JWT_SECRET: "test-access-secret-at-least-32-characters", JWT_REFRESH_SECRET: "test-refresh-secret-at-least-32-characters", JWT_EXPIRES_IN: "15m", JWT_REFRESH_EXPIRES_IN: "7d" } }));
vi.mock("../src/services/storage.service.js", () => ({ storeImage: vi.fn(async () => ({ url: "/uploads/test-photo.png" })), deleteStoredImage: mock.destroy }));
import { assignmentPhotosRouter, photosRouter } from "../src/routes/photos.routes.js";
import { damagesRouter } from "../src/routes/damages.routes.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
import { signAccessToken } from "../src/utils/jwt.js";
let server: Server; let base: string;
beforeAll(async () => {
  const app = express(); app.use(express.json()); app.use("/assignments/:id/photos", assignmentPhotosRouter); app.use("/photos", photosRouter); app.use("/damages", damagesRouter); app.use(errorHandler);
  server = app.listen(0, "127.0.0.1"); await new Promise<void>((resolve) => server.once("listening", resolve)); const address = server.address(); if (!address || typeof address === "string") throw new Error("Không mở được test server"); base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); });
beforeEach(() => {
  vi.resetAllMocks();
  mock.db.user.findUnique.mockImplementation(async ({ where }) => ({ status: "ACTIVE", role: { code: where.id === "staff-1" ? "STAFF" : "CUSTOMER" } }));
  const assignment = { id: "shift-1", staffId: "staff-1", status: "SCHEDULED", contract: { status: "APPROVED", handedOverAt: null }, damageReports: [] };
  mock.db.staffAssignment.findUnique.mockResolvedValue(assignment);
  mock.db.staffAssignment.findUniqueOrThrow.mockResolvedValue(assignment);
  mock.db.assignmentPhoto.create.mockImplementation(async ({ data }) => ({ id: "photo-1", ...data }));
});
const request = (path: string, method: string, body?: unknown, user = "staff-1") => fetch(base + path, { method, headers: { Authorization: `Bearer ${signAccessToken(user, user === "staff-1" ? "STAFF" : "CUSTOMER")}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
it("Staff không gắn ảnh của người khác vào ca của mình", async () => {
  const response = await request("/assignments/shift-1/photos", "POST", { type: "BEFORE_SETUP", url: "https://res.cloudinary.com/test-cloud/image/upload/v1/wedding-management/staff/staff-2/image.png" });
  expect(response.status).toBe(422); expect(mock.db.assignmentPhoto.create).not.toHaveBeenCalled();
});
it("ảnh Staff vừa tải trong folder của mình vẫn được lưu bình thường", async () => {
  const form = new FormData(); form.set("type", "BEFORE_SETUP"); form.set("image", new Blob([new Uint8Array([137,80,78,71,13,10,26,10])], { type: "image/png" }), "photo.png");
  expect((await fetch(base + "/assignments/shift-1/photos", { method: "POST", headers: { Authorization: `Bearer ${signAccessToken("staff-1", "STAFF")}` }, body: form })).status).toBe(201);
  expect(mock.db.assignmentPhoto.create).toHaveBeenCalledOnce();
});
it("gỡ ảnh lịch sử không chứng minh được sở hữu file không xóa vật lý nhầm tài nguyên", async () => {
  mock.db.assignmentPhoto.findUnique.mockResolvedValue({ id: "photo-1", type: "BEFORE_SETUP", uploaderId: "staff-1", assignment: { status: "SCHEDULED", contract: { status: "APPROVED", handedOverAt: null }, damageReports: [] }, url: "https://res.cloudinary.com/test-cloud/image/upload/v1/wedding-management/shared.png" });
  expect((await request("/photos/photo-1", "DELETE")).status).toBe(204);
  expect(mock.db.assignmentPhoto.delete).toHaveBeenCalledOnce(); expect(mock.destroy).toHaveBeenCalledOnce();
});
it("Customer không truy cập chức năng ảnh hiện trường hoặc hư hại", async () => {
  expect((await request("/assignments/shift-1/photos", "GET", undefined, "customer-1")).status).toBe(403);
  expect((await request("/damages", "GET", undefined, "customer-1")).status).toBe(403);
});
it("không xóa ảnh hư hại đã có báo cáo hoặc ảnh trước thi công đã check-in", async () => {
  for (const state of [{ type: "DAMAGE_ISSUE", status: "SCHEDULED", reports: [{ id: "report" }] }, { type: "BEFORE_SETUP", status: "CHECKED_IN", reports: [] }]) {
    mock.db.assignmentPhoto.findUnique.mockResolvedValue({ id: "photo", uploaderId: "staff-1", type: state.type, assignment: { status: state.status, contract: { status: "IN_PROGRESS", handedOverAt: null }, damageReports: state.reports } });
    expect((await request("/photos/photo", "DELETE")).status).toBe(409);
  }
  expect(mock.db.assignmentPhoto.delete).not.toHaveBeenCalled(); expect(mock.destroy).not.toHaveBeenCalled();
});
it("bàn giao rồi không cho thêm ảnh mới", async () => {
  mock.db.staffAssignment.findUnique.mockResolvedValue({ id: "shift-1", staffId: "staff-1", contract: { status: "IN_PROGRESS", handedOverAt: new Date() } });
  expect((await request("/assignments/shift-1/photos", "POST", { type: "DAMAGE_ISSUE", url: "https://res.cloudinary.com/test-cloud/image/upload/v1/wedding-management/staff/staff-1/image.png" })).status).toBe(409);
  expect(mock.db.assignmentPhoto.create).not.toHaveBeenCalled();
});
