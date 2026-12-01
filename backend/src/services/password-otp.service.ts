import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { sendEmail, escapeEmailHtml } from "./email.service.js";
import { ApiError } from "../utils/api-error.js";

export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_SECONDS = 60;
export const hashResetOtp = (id: string, code: string) => createHmac("sha256", env.JWT_SECRET).update(`${id}:${code}`).digest("hex");
const sameHash = (left: string, right: string) => left.length === right.length && timingSafeEqual(Buffer.from(left), Buffer.from(right));
export const requestPasswordOtp = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user || user.status !== "ACTIVE") return;
  const code = String(randomInt(100000, 1000000)); const id = randomUUID();
  const created = await prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    const recent = await tx.passwordResetToken.findFirst({ where: { userId: user.id, kind: "OTP" }, orderBy: { createdAt: "desc" } });
    if (recent && recent.createdAt.getTime() > Date.now() - OTP_RESEND_SECONDS * 1000) return false;
    await tx.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: new Date() } });
    await tx.passwordResetToken.create({ data: { id, userId: user.id, kind: "OTP", tokenHash: hashResetOtp(id, code), expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60000) } });
    return true;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  if (!created) return;
  const sent = await sendEmail({ to: user.email, subject: "Green Wedding - Mã OTP đặt lại mật khẩu", text: `Mã OTP đặt lại mật khẩu của bạn là ${code}. Có hiệu lực ${OTP_TTL_MINUTES} phút. Không chia sẻ mã với bất kỳ ai. Nếu bạn không yêu cầu, hãy bỏ qua email này.`, html: `<p>Xin chào ${escapeEmailHtml(user.fullName)},</p><p>Mã OTP đặt lại mật khẩu:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>Mã có hiệu lực ${OTP_TTL_MINUTES} phút. Không chia sẻ mã với bất kỳ ai. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>` });
  if (!sent) { await prisma.passwordResetToken.updateMany({ where: { id, usedAt: null }, data: { usedAt: new Date() } }); console.warn("Chưa gửi được OTP; không xuất mã hoặc địa chỉ email."); }
};
export const resetPasswordWithOtp = async (email: string, code: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user || user.status !== "ACTIVE") throw new ApiError(422, "Mã OTP không hợp lệ hoặc đã hết hạn.");
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    const token = await tx.passwordResetToken.findFirst({ where: { userId: user.id, kind: "OTP", usedAt: null }, orderBy: { createdAt: "desc" } });
    if (!token || token.expiresAt <= new Date() || token.attempts >= OTP_MAX_ATTEMPTS) return false;
    if (!sameHash(hashResetOtp(token.id, code), token.tokenHash)) {
      await tx.passwordResetToken.update({ where: { id: token.id }, data: { attempts: { increment: 1 }, ...(token.attempts + 1 >= OTP_MAX_ATTEMPTS ? { usedAt: new Date() } : {}) } });
      return false;
    }
    await tx.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: new Date() } });
    await tx.user.update({ where: { id: user.id }, data: { passwordHash, tokenVersion: { increment: 1 } } });
    await tx.refreshToken.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
    await tx.auditLog.create({ data: { userId: user.id, action: "RESET_PASSWORD_OTP", entityType: "User", entityId: user.id } });
    return true;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  if (!result) throw new ApiError(422, "Mã OTP không hợp lệ, đã hết hạn hoặc đã vượt số lần thử. Vui lòng yêu cầu mã mới nếu cần.");
};
