import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { imageUpload } from "../middlewares/upload.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { deleteStoredImage, storeImage } from "../services/storage.service.js";
import { Prisma } from "@prisma/client";

const assertPhotosOpen = (contract: { status: string; handedOverAt: Date | null }) => {
  if (contract.handedOverAt || ["COMPLETED", "CANCELLED", "REJECTED"].includes(contract.status)) throw new ApiError(409, "Hợp đồng đã bàn giao hoặc đóng, ảnh hiện trường đã khóa.");
};

export const assignmentPhotosRouter = Router({ mergeParams: true });
assignmentPhotosRouter.use(authenticate, authorize("ADMIN", "STAFF"));
assignmentPhotosRouter.post("/", imageUpload.single("image"), asyncHandler(async (req, res) => {
  const assignment = await prisma.staffAssignment.findUnique({ where: { id: req.params.id! }, include: { contract: true } });
  if (!assignment) throw new ApiError(404, "Khong tim thay ca lam viec");
  if (req.auth!.role !== "ADMIN" && assignment.staffId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen tai anh cho ca nay");
  assertPhotosOpen(assignment.contract);
  const input = z.object({
    type: z.enum(["BEFORE_SETUP", "AFTER_SETUP", "DAMAGE_ISSUE"]),
    note: z.string().trim().max(500).optional(),
  }).parse(req.body);
  if (!req.file) throw new ApiError(422, "Vui lòng chọn ảnh từ thiết bị.");
  const stored = await storeImage(req.file);
  let data;
  try {
    data = await prisma.$transaction(async (tx) => {
      const current = await tx.staffAssignment.findUniqueOrThrow({ where: { id: assignment.id }, include: { contract: true } });
      if (req.auth!.role !== "ADMIN" && current.staffId !== req.auth!.userId) throw new ApiError(403, "Ca vừa được phân công cho người khác.");
      assertPhotosOpen(current.contract);
      return tx.assignmentPhoto.create({ data: { assignmentId: assignment.id, uploaderId: req.auth!.userId, type: input.type, note: input.note, ...stored } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (req.file) await deleteStoredImage(stored.url).catch(() => undefined);
    throw error;
  }
  res.status(201).json({ success: true, data });
}));
assignmentPhotosRouter.get("/", asyncHandler(async (req, res) => {
  const assignment = await prisma.staffAssignment.findUnique({ where: { id: req.params.id! } });
  if (!assignment) throw new ApiError(404, "Khong tim thay ca lam viec");
  if (req.auth!.role !== "ADMIN" && assignment.staffId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen xem anh");
  const data = await prisma.assignmentPhoto.findMany({ where: { assignmentId: assignment.id }, orderBy: { createdAt: "asc" } });
  res.json({ success: true, data });
}));

export const photosRouter = Router()
  .use(authenticate, authorize("ADMIN", "STAFF"))
  .delete("/:id", asyncHandler(async (req, res) => {
    const photo = await prisma.$transaction(async (tx) => {
      const item = await tx.assignmentPhoto.findUnique({ where: { id: req.params.id! }, include: { assignment: { include: { contract: true, damageReports: { select: { id: true } } } } } });
      if (!item) throw new ApiError(404, "Khong tim thay anh");
      if (req.auth!.role !== "ADMIN" && item.uploaderId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen xoa anh");
      assertPhotosOpen(item.assignment.contract);
      if ((item.type === "DAMAGE_ISSUE" && item.assignment.damageReports.length) || (item.type === "BEFORE_SETUP" && item.assignment.status !== "SCHEDULED") || (item.type === "AFTER_SETUP" && ["CHECKED_OUT", "COMPLETED"].includes(item.assignment.status))) throw new ApiError(409, "Ảnh đã dùng làm bằng chứng check-in/out hoặc báo cáo hư hại, không được xóa.");
      await tx.assignmentPhoto.delete({ where: { id: item.id } });
      return item;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    await deleteStoredImage(photo.url);
    res.status(204).send();
  }));
