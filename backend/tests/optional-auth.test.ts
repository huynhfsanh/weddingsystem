import { beforeEach, expect, it, vi } from "vitest";
const findUser = vi.hoisted(() => vi.fn());
vi.mock("../src/config/prisma.js", () => ({ prisma: { user: { findUnique: findUser } } }));
vi.mock("../src/utils/jwt.js", () => ({ verifyAccessToken: () => ({ sub: "user-1", role: "ADMIN" }) }));
import { optionalAuthenticate } from "../src/middlewares/auth.js";
beforeEach(() => vi.resetAllMocks());
it("optional auth lấy quyền mới nhất từ database, không tin quyền cũ trong JWT", async () => {
  findUser.mockResolvedValue({ status: "ACTIVE", role: { code: "CUSTOMER" } }); const req: any = { headers: { authorization: "Bearer test-token" } }; const next = vi.fn();
  await optionalAuthenticate(req, {} as any, next); expect(req.auth).toEqual({ userId: "user-1", role: "CUSTOMER" }); expect(next).toHaveBeenCalledWith();
});
it.each([null, { status: "LOCKED", role: { code: "ADMIN" } }])("tài khoản xóa/khóa không được gắn danh tính khi gửi form công khai", async (user) => {
  findUser.mockResolvedValue(user); const req: any = { headers: { authorization: "Bearer test-token" } }; const next = vi.fn();
  await optionalAuthenticate(req, {} as any, next); expect(req.auth).toBeUndefined(); expect(next).toHaveBeenCalledWith();
});

it("phiên đã thu hồi không được gắn danh tính trong form công khai", async () => {
  findUser.mockResolvedValue({ status: "ACTIVE", tokenVersion: 1, role: { code: "ADMIN" } }); const req: any = { headers: { authorization: "Bearer test-token" } }; const next = vi.fn();
  await optionalAuthenticate(req, {} as any, next); expect(req.auth).toBeUndefined(); expect(next).toHaveBeenCalledWith();
});
