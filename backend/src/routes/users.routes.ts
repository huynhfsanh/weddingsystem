import { Prisma } from "@prisma/client";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { imageUpload } from "../middlewares/upload.js";
import { saveUserAvatar, clearUserAvatar } from "../services/user-avatar.service.js";
import { optionalPhoneInput } from "../validators/phone-input.js";

const router = Router();
router.use(authenticate, authorize("ADMIN"));
const select = { id: true, email: true, fullName: true, phone: true, avatarUrl: true, status: true, role: { select: { code: true, name: true } }, createdAt: true } as const;

router.post("/:id/avatar", imageUpload.single("avatar"), asyncHandler(async (req, res) => {
  res.json({ success: true, data: await saveUserAvatar(req.params.id!, req.file) });
}));
router.delete("/:id/avatar", asyncHandler(async (req, res) => {
  res.json({ success: true, data: await clearUserAvatar(req.params.id!) });
}));

router.get("/", asyncHandler(async (req, res) => {
  const role = z.enum(["ADMIN", "STAFF", "CUSTOMER"]).optional().parse(req.query.role);
  const data = await prisma.user.findMany({ where: role ? { role: { code: role } } : undefined, select, orderBy: { createdAt: "desc" } });
  res.json({ success: true, data });
}));
router.get("/:id", asyncHandler(async (req, res) => {
  const data = await prisma.user.findUnique({ where: { id: req.params.id! }, select });
  if (!data) throw new ApiError(404, "Khong tim thay nguoi dung");
  res.json({ success: true, data });
}));
router.post("/", asyncHandler(async (req, res) => {
  const input = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(72),
    fullName: z.string().min(2),
    phone: optionalPhoneInput,
    role: z.enum(["ADMIN", "STAFF", "CUSTOMER"]),
  }).parse(req.body);
  const role = await prisma.role.findUnique({ where: { code: input.role } });
  if (!role) throw new ApiError(503, "Du lieu role chua duoc khoi tao");
  const data = await prisma.user.create({
    data: { email: input.email.toLowerCase(), passwordHash: await bcrypt.hash(input.password, 12), fullName: input.fullName, phone: input.phone, roleId: role.id },
    select,
  });
  res.status(201).json({ success: true, data });
}));
router.post("/staff", asyncHandler(async (req, res) => {
  const input = z.object({ email: z.string().email(), password: z.string().min(8).max(72), fullName: z.string().min(2), phone: optionalPhoneInput }).parse(req.body);
  const { password, ...profile } = input;
  const role = await prisma.role.findUnique({ where: { code: "STAFF" } });
  if (!role) throw new ApiError(503, "Du lieu role chua duoc khoi tao");
  const data = await prisma.user.create({ data: { ...profile, email: profile.email.toLowerCase(), passwordHash: await bcrypt.hash(password, 12), roleId: role.id }, select });
  res.status(201).json({ success: true, data });
}));
router.patch("/:id", asyncHandler(async (req, res) => {
  const input = z.object({ email: z.string().email().optional(), fullName: z.string().min(2).optional(), phone: optionalPhoneInput }).parse(req.body);
  if (input.email) input.email = input.email.toLowerCase();
  const data = await prisma.user.update({ where: { id: req.params.id! }, data: input, select });
  res.json({ success: true, data });
}));
router.patch("/:id/status", asyncHandler(async (req, res) => {
  const { status } = z.object({ status: z.enum(["ACTIVE", "INACTIVE", "LOCKED"]) }).parse(req.body);
  if (req.params.id === req.auth!.userId && status !== "ACTIVE") throw new ApiError(422, "Ban khong the tu khoa hoac vo hieu hoa tai khoan dang dung");
  const current = await prisma.user.findUnique({ where: { id: req.params.id! }, select });
  if (!current) throw new ApiError(404, "Không tìm thấy tài khoản.");
  if (current.status === status) { res.json({ success: true, data: current }); return; }
  const data = await prisma.$transaction(async (tx) => {
    const data = await tx.user.update({ where: { id: req.params.id! }, data: { status, tokenVersion: { increment: 1 } }, select });
    await tx.refreshToken.updateMany({ where: { userId: data.id, revokedAt: null }, data: { revokedAt: new Date() } });
    return data;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.json({ success: true, data });
}));
router.patch("/:id/role", asyncHandler(async (req, res) => {
  const { role: code } = z.object({ role: z.enum(["ADMIN", "STAFF", "CUSTOMER"]) }).parse(req.body);
  if (req.params.id === req.auth!.userId && code !== "ADMIN") throw new ApiError(422, "Ban khong the tu ha quyen tai khoan dang dung");
  const current = await prisma.user.findUnique({ where: { id: req.params.id! }, select });
  if (!current) throw new ApiError(404, "Không tìm thấy tài khoản.");
  if (current.role.code === code) { res.json({ success: true, data: current }); return; }
  const role = await prisma.role.findUniqueOrThrow({ where: { code } });
  const data = await prisma.$transaction(async (tx) => {
    const data = await tx.user.update({ where: { id: req.params.id! }, data: { roleId: role.id, tokenVersion: { increment: 1 } }, select });
    await tx.refreshToken.updateMany({ where: { userId: data.id, revokedAt: null }, data: { revokedAt: new Date() } });
    return data;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.json({ success: true, data });
}));
router.patch("/:id/reset-password", asyncHandler(async (req, res) => {
  const { password } = z.object({ password: z.string().min(8).max(72) }).parse(req.body);
  await prisma.$transaction([
    prisma.user.update({ where: { id: req.params.id! }, data: { passwordHash: await bcrypt.hash(password, 12), tokenVersion: { increment: 1 } } }),
    prisma.refreshToken.updateMany({ where: { userId: req.params.id!, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  res.json({ success: true, message: "Da dat lai mat khau" });
}));
router.delete("/:id", asyncHandler(async (req, res) => {
  if (req.params.id === req.auth!.userId) throw new ApiError(422, "Ban khong the tu xoa tai khoan dang dung");
  await prisma.$transaction([
    prisma.user.update({ where: { id: req.params.id! }, data: { status: "INACTIVE", tokenVersion: { increment: 1 } } }),
    prisma.refreshToken.updateMany({ where: { userId: req.params.id!, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  res.status(204).send();
}));

export { router as usersRouter };
