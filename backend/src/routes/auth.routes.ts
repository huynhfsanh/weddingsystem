import { requestPasswordOtp, resetPasswordWithOtp } from "../services/password-otp.service.js";
import { optionalPhoneInput } from "../validators/phone-input.js";
import { resetPassword } from "../services/password-reset.service.js";
import { Prisma } from "@prisma/client";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { imageUpload } from "../middlewares/upload.js";
import { saveUserAvatar, clearUserAvatar } from "../services/user-avatar.service.js";
import { hashToken } from "../utils/hash.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { writeAuditLog } from "../services/audit.service.js";
import { env } from "../config/env.js";

const router = Router();
const credentialsSchema = z.object({ email: z.string().email(), password: z.string().min(8).max(72) });
const publicUserSelect = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  avatarUrl: true,
  status: true,
  role: { select: { code: true, name: true } },
} as const;

const issueTokens = async (userId: string, role: "ADMIN" | "STAFF" | "CUSTOMER", client: Pick<Prisma.TransactionClient, "refreshToken"> = prisma, tokenVersion = 0) => {
  const accessToken = signAccessToken(userId, role, tokenVersion);
  const refreshToken = signRefreshToken(userId);
  const payload = verifyRefreshToken(refreshToken);
  await client.refreshToken.create({
    data: { userId, tokenHash: hashToken(refreshToken), expiresAt: new Date(payload.exp * 1000) },
  });
  return { accessToken, refreshToken };
};

router.post("/register", asyncHandler(async (req, res) => {
  const input = credentialsSchema.extend({
    fullName: z.string().trim().min(2).max(100),
    phone: optionalPhoneInput,
  }).parse(req.body);
  const exists = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (exists) throw new ApiError(409, "Email da duoc su dung");
  const role = await prisma.role.findUnique({ where: { code: "CUSTOMER" } });
  if (!role) throw new ApiError(503, "He thong chua duoc khoi tao du lieu role");
  const user = await prisma.user.create({
    data: {
      roleId: role.id,
      email: input.email.toLowerCase(),
      passwordHash: await bcrypt.hash(input.password, 12),
      fullName: input.fullName,
      phone: input.phone,
    },
    select: publicUserSelect,
  });
  const tokens = await issueTokens(user.id, user.role.code);
  res.status(201).json({ success: true, data: { user, ...tokens } });
}));

router.post("/login", asyncHandler(async (req, res) => {
  const input = credentialsSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() }, include: { role: true } });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new ApiError(401, "Email hoac mat khau khong dung");
  }
  if (user.status !== "ACTIVE") throw new ApiError(403, "Tai khoan dang bi khoa hoac ngung hoat dong");
  const tokens = await issueTokens(user.id, user.role.code, prisma, user.tokenVersion);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  req.auth = { userId: user.id, role: user.role.code };
  await writeAuditLog(req, "LOGIN", "User", user.id);
  const { passwordHash: _passwordHash, ...safeUser } = user;
  res.json({ success: true, data: { user: safeUser, ...tokens } });
}));

router.post("/forgot-password", asyncHandler(async (req, res) => {
  const { email } = z.object({ email: z.string().email() }).parse(req.body);
  await requestPasswordOtp(email);
  res.json({ success: true, message: "Nếu email đã đăng ký và đang hoạt động, mã OTP sẽ được gửi tới hộp thư. Mã có hiệu lực 10 phút.", resendAfterSeconds: 60 });
}));
router.post("/reset-password", asyncHandler(async (req, res) => {
  const password = z.string().min(8).max(72);
  const input = z.union([z.object({ email: z.string().email(), otp: z.string().regex(/^\d{6}$/), newPassword: password }), z.object({ token: z.string().min(32), newPassword: password })]).parse(req.body);
  if ("otp" in input) await resetPasswordWithOtp(input.email, input.otp, input.newPassword);
  else await resetPassword(input.token, input.newPassword);
  res.json({ success: true, message: "Đã đặt lại mật khẩu. Bạn có thể đăng nhập bằng mật khẩu mới." });
}));

router.post("/refresh", asyncHandler(async (req, res) => {
  const { refreshToken } = z.object({ refreshToken: z.string().min(1) }).parse(req.body);
  let payload: ReturnType<typeof verifyRefreshToken>;
  try { payload = verifyRefreshToken(refreshToken); } catch { throw new ApiError(401, "Refresh token khong hop le"); }
  const tokens = await prisma.$transaction(async (tx) => {
    const stored = await tx.refreshToken.findUnique({ where: { tokenHash: hashToken(refreshToken) }, include: { user: { include: { role: true } } } });
    if (!stored || stored.userId !== payload.sub || stored.revokedAt || stored.expiresAt < new Date() || stored.user.status !== "ACTIVE") throw new ApiError(401, "Phiên đăng nhập đã hết hạn.");
    const claimed = await tx.refreshToken.updateMany({ where: { id: stored.id, revokedAt: null }, data: { revokedAt: new Date() } });
    if (claimed.count !== 1) throw new ApiError(401, "Phiên đăng nhập đã được làm mới.");
    return issueTokens(stored.userId, stored.user.role.code, tx, stored.user.tokenVersion);
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.json({ success: true, data: tokens });
}));

router.post("/logout", asyncHandler(async (req, res) => {
  const { refreshToken } = z.object({ refreshToken: z.string().optional() }).parse(req.body);
  if (refreshToken) {
    await prisma.refreshToken.updateMany({ where: { tokenHash: hashToken(refreshToken), revokedAt: null }, data: { revokedAt: new Date() } });
  }
  res.status(204).send();
}));

router.get("/me", authenticate, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.auth!.userId }, select: publicUserSelect });
  if (!user) throw new ApiError(404, "Khong tim thay tai khoan");
  res.json({ success: true, data: user });
}));

router.post("/avatar", authenticate, authorize("ADMIN", "STAFF"), imageUpload.single("avatar"), asyncHandler(async (req, res) => {
  const user = await saveUserAvatar(req.auth!.userId, req.file);
  res.json({ success: true, data: user });
}));
router.delete("/avatar", authenticate, authorize("ADMIN", "STAFF"), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await clearUserAvatar(req.auth!.userId) });
}));

router.patch("/profile", authenticate, asyncHandler(async (req, res) => {
  const input = z.object({ fullName: z.string().trim().min(2).max(100), phone: optionalPhoneInput }).parse(req.body);
  const user = await prisma.user.update({ where: { id: req.auth!.userId }, data: input, select: publicUserSelect });
  res.json({ success: true, data: user });
}));

router.patch("/change-password", authenticate, asyncHandler(async (req, res) => {
  const input = z.object({ currentPassword: z.string(), newPassword: z.string().min(8).max(72) }).parse(req.body);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.auth!.userId } });
  if (!(await bcrypt.compare(input.currentPassword, user.passwordHash))) throw new ApiError(422, "Mat khau hien tai khong dung");
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(input.newPassword, 12), tokenVersion: { increment: 1 } } }),
    prisma.refreshToken.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  res.json({ success: true, message: "Da doi mat khau" });
}));

export { router as authRouter };
