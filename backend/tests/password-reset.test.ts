import { beforeEach, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ passwordResetToken: { findUnique: vi.fn(), updateMany: vi.fn() }, user: { update: vi.fn() }, refreshToken: { updateMany: vi.fn() }, auditLog: { create: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { $transaction: (fn: (tx: typeof db) => unknown) => fn(db) } }));
vi.mock("bcryptjs", () => ({ default: { hash: vi.fn().mockResolvedValue("test-password-hash") } }));
import { resetPassword } from "../src/services/password-reset.service.js";
beforeEach(() => { vi.clearAllMocks(); db.passwordResetToken.findUnique.mockResolvedValue({ id: "reset-1", userId: "user-1", usedAt: null, expiresAt: new Date(Date.now() + 60_000), user: { status: "ACTIVE" } }); db.passwordResetToken.updateMany.mockResolvedValue({ count: 1 }); });
it("đặt lại mật khẩu, thu hồi refresh và audit cùng transaction", async () => {
  await resetPassword("test-only-token", "test-only-password");
  expect(db.passwordResetToken.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ usedAt: null, expiresAt: { gt: expect.any(Date) } }) }));
  expect(db.user.update).toHaveBeenCalledWith({ where: { id: "user-1" }, data: { passwordHash: "test-password-hash", tokenVersion: { increment: 1 } } }); expect(db.refreshToken.updateMany).toHaveBeenCalledOnce(); expect(db.auditLog.create).toHaveBeenCalledOnce();
});
it("yêu cầu thứ hai không đổi mật khẩu nếu token đã bị claim", async () => {
  db.passwordResetToken.updateMany.mockResolvedValue({ count: 0 });
  await expect(resetPassword("test-only-token", "test-only-password")).rejects.toMatchObject({ statusCode: 409 });
  expect(db.user.update).not.toHaveBeenCalled(); expect(db.refreshToken.updateMany).not.toHaveBeenCalled();
});
it.each(["used", "expired", "locked", "missing"])("chặn mã đặt lại mật khẩu %s", async (kind) => {
  const token = { id: "reset-1", userId: "user-1", usedAt: kind === "used" ? new Date() : null, expiresAt: new Date(Date.now() + (kind === "expired" ? -1000 : 60_000)), user: { status: kind === "locked" ? "LOCKED" : "ACTIVE" } };
  db.passwordResetToken.findUnique.mockResolvedValue(kind === "missing" ? null : token);
  await expect(resetPassword("test-only-token", "test-only-password")).rejects.toMatchObject({ statusCode: 422 }); expect(db.user.update).not.toHaveBeenCalled();
});
