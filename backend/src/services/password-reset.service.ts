import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { hashToken } from "../utils/hash.js";
import { ApiError } from "../utils/api-error.js";

export const resetPassword = async (rawToken: string, password: string) => {
  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const token = await tx.passwordResetToken.findUnique({ where: { tokenHash: hashToken(rawToken) }, include: { user: { select: { status: true } } } });
    if (!token || token.usedAt || token.expiresAt <= now || token.user.status !== "ACTIVE") throw new ApiError(422, "Mã đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.");
    const claimed = await tx.passwordResetToken.updateMany({ where: { id: token.id, usedAt: null, expiresAt: { gt: now } }, data: { usedAt: now } });
    if (claimed.count !== 1) throw new ApiError(409, "Mã đặt lại mật khẩu đã được sử dụng. Vui lòng yêu cầu mã mới.");
    await tx.user.update({ where: { id: token.userId }, data: { passwordHash, tokenVersion: { increment: 1 } } });
    await tx.refreshToken.updateMany({ where: { userId: token.userId, revokedAt: null }, data: { revokedAt: now } });
    await tx.auditLog.create({ data: { userId: token.userId, action: "RESET_PASSWORD", entityType: "User", entityId: token.userId } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
};
