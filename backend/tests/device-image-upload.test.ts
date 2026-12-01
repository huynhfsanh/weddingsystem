import express from "express";
import type { Server } from "node:http";
import { beforeAll, afterAll, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  db: { weddingPackage: { create: vi.fn(), update: vi.fn() }, packageImage: { findFirst: vi.fn(), update: vi.fn(), updateMany: vi.fn() }, menuCombo: { findUnique: vi.fn() }, menuDish: { create: vi.fn(), update: vi.fn(), findFirst: vi.fn() }, siteContent: { create: vi.fn(), update: vi.fn() } },
  store: vi.fn(), remove: vi.fn(),
}));
vi.mock("../src/config/prisma.js", () => ({ prisma: { ...mocks.db, $transaction: (fn: any) => fn(mocks.db) } }));
vi.mock("../src/services/storage.service.js", () => ({ storeImage: mocks.store, storeMedia: mocks.store, deleteStoredImage: mocks.remove }));
vi.mock("../src/middlewares/auth.js", () => ({
  authenticate: (req: any, res: any, next: any) => req.headers["x-role"] ? next() : res.sendStatus(401),
  authorize: () => (req: any, res: any, next: any) => req.headers["x-role"] === "ADMIN" ? next() : res.sendStatus(403),
}));
import { packagesRouter } from "../src/routes/packages.routes.js";
import { menuRouter } from "../src/routes/menu.routes.js";
import { siteContentRouter } from "../src/routes/site-content.routes.js";
import { errorHandler } from "../src/middlewares/error-handler.js";
let server: Server, base: string;
beforeAll(async () => {
  const app = express(); app.use(express.json()); app.use("/packages", packagesRouter); app.use("/menu", menuRouter); app.use("/content", siteContentRouter); app.use(errorHandler);
  server = app.listen(0, "127.0.0.1"); await new Promise<void>(resolve => server.once("listening", resolve));
  const address = server.address(); if (!address || typeof address === "string") throw new Error("Không mở được test server"); base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())); });
beforeEach(() => {
  vi.resetAllMocks(); mocks.store.mockResolvedValue({ url: "/uploads/test.png" }); mocks.remove.mockResolvedValue(undefined);
  for (const model of [mocks.db.weddingPackage, mocks.db.menuDish, mocks.db.siteContent]) model.create.mockImplementation(async ({ data }) => ({ id: "new", ...data }));
  mocks.db.menuCombo.findUnique.mockResolvedValue({ id: "combo" }); mocks.db.menuDish.findFirst.mockResolvedValue({ id: "dish" });
  mocks.db.menuDish.update.mockImplementation(async ({ data }) => ({ id: "dish", ...data }));
  mocks.db.packageImage.findFirst.mockResolvedValue({ id: "image", packageId: "pkg", isCover: true, sortOrder: 5 });
  mocks.db.packageImage.update.mockImplementation(async ({ data }) => ({ id: "image", isCover: true, sortOrder: 5, ...data }));
});
const multipart = (data: Record<string, string>, field = "image", type = "image/png", size = 3) => {
  const body = new FormData(); for (const [key, value] of Object.entries(data)) body.set(key, value);
  body.set(field, new Blob([new Uint8Array(size)], { type }), "photo.png"); return body;
};
const send = (path: string, body: FormData, method = "POST", role = "ADMIN") => fetch(base + path, { method, headers: { "x-role": role }, body });
it("tạo gói và ảnh bìa trong một yêu cầu, không cần URL", async () => {
  const res = await send("/packages", multipart({ name: "Gói mới", slug: "goi-moi", style: "Rustic", description: "Mô tả gói cưới mới", basePrice: "50000", standardTables: "20", isActive: "false" }));
  expect(res.status).toBe(201); expect((await res.json()).data).toMatchObject({ imageUrl: "/uploads/test.png", isActive: false });
});
it("thay ảnh gallery giữ trạng thái ảnh bìa và cập nhật ảnh bìa gói", async () => {
  const res = await send("/packages/pkg/images/image", multipart({ altText: "Ảnh mới" }), "PATCH"); expect(res.status).toBe(200);
  expect(mocks.db.packageImage.update.mock.calls[0][0].data).toEqual({ altText: "Ảnh mới", url: "/uploads/test.png" });
  expect(mocks.db.weddingPackage.update).toHaveBeenCalledWith({ where: { id: "pkg" }, data: { imageUrl: "/uploads/test.png" } });
});
it("tạo món kèm ảnh, cho phép đường dẫn tham khảo trống và boolean multipart", async () => {
  const res = await send("/menu/combo/dishes", multipart({ name: "Gà hấp", referenceUrl: "", isActive: "false" }));
  expect(res.status).toBe(201); expect((await res.json()).data).toMatchObject({ name: "Gà hấp", referenceUrl: null, imageUrl: "/uploads/test.png", isActive: false });
});
it("chỉ thay ảnh món không tự bật lại món hoặc đổi thứ tự", async () => {
  expect((await send("/menu/combo/dishes/dish", multipart({}), "PATCH")).status).toBe(200);
  expect(mocks.db.menuDish.update.mock.calls[0][0].data).toEqual({ imageUrl: "/uploads/test.png" });
});
it("tạo nội dung IMAGE trực tiếp từ file không cần value URL", async () => {
  const res = await send("/content", multipart({ key: "home.image", section: "home", label: "Ảnh mới", type: "IMAGE", isActive: "false" }, "file"));
  expect(res.status).toBe(201); expect((await res.json()).data).toMatchObject({ value: "/uploads/test.png", isActive: false });
});
it("không lưu file nếu dữ liệu món không hợp lệ", async () => {
  expect((await send("/menu/combo/dishes", multipart({ name: "" }))).status).toBe(422); expect(mocks.store).not.toHaveBeenCalled(); expect(mocks.db.menuDish.create).not.toHaveBeenCalled();
});
it("dọn file vừa tải nếu lưu dữ liệu thất bại", async () => {
  mocks.db.menuDish.create.mockRejectedValue(new Error("QA lỗi ghi dữ liệu")); const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  try { expect((await send("/menu/combo/dishes", multipart({ name: "Gà hấp" }))).status).toBe(500); expect(mocks.remove).toHaveBeenCalledWith("/uploads/test.png"); } finally { log.mockRestore(); }
});
it("chặn người không có quyền trước khi lưu ảnh", async () => {
  expect((await send("/packages/pkg", multipart({}), "PATCH", "CUSTOMER")).status).toBe(403); expect(mocks.store).not.toHaveBeenCalled();
});
it.each([{ type: "image/heic", size: 3, status: 415 }, { type: "image/png", size: 8 * 1024 * 1024 + 1, status: 413 }])("chặn file $type/$size", async ({ type, size, status }) => {
  expect((await send("/packages/pkg", multipart({}, "image", type, size), "PATCH")).status).toBe(status); expect(mocks.store).not.toHaveBeenCalled();
});
it("chặn video khi tạo nội dung ảnh", async () => {
  expect((await send("/content", multipart({ key: "home.image", section: "home", label: "Ảnh", type: "IMAGE" }, "file", "video/mp4"))).status).toBe(422); expect(mocks.store).not.toHaveBeenCalled();
});
it("sửa đường dẫn ảnh nội dung không tự đổi thành TEXT hoặc bật lại nội dung ẩn", async () => {
  mocks.db.siteContent.update.mockImplementation(async ({ data }) => ({ id: "content", type: "IMAGE", isActive: false, sortOrder: 9, ...data }));
  const res = await fetch(base + "/content/content", { method: "PATCH", headers: { "x-role": "ADMIN", "Content-Type": "application/json" }, body: JSON.stringify({ value: "/uploads/new.png" }) });
  expect(res.status).toBe(200); expect(mocks.db.siteContent.update.mock.calls[0][0].data).toEqual({ value: "/uploads/new.png" });
  expect((await res.json()).data).toMatchObject({ type: "IMAGE", isActive: false, sortOrder: 9 });
});
