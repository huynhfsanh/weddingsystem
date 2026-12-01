import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { Prisma } from "@prisma/client";

const assertDamageOpen = async (tx: Prisma.TransactionClient, contractId: string) => {
  const contract = await tx.weddingContract.findUniqueOrThrow({ where: { id: contractId } });
  if (contract.handedOverAt || ["COMPLETED", "CANCELLED", "REJECTED"].includes(contract.status)) throw new ApiError(409, "Hợp đồng đã chốt bàn giao hoặc đóng; không thể thay đổi báo cáo hư hại.");
};
const editDamage = <T>(id: string, work: (tx: Prisma.TransactionClient, report: { id: string; contractId: string; approvedCost: Prisma.Decimal | null; status: string }) => Promise<T>) => prisma.$transaction(async (tx) => {
  const report = await tx.damageReport.findUnique({ where: { id } });
  if (!report) throw new ApiError(404, "Không tìm thấy báo cáo hư hại.");
  await assertDamageOpen(tx, report.contractId);
  return work(tx, report);
}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

export const assignmentDamagesRouter = Router({ mergeParams: true });
assignmentDamagesRouter.use(authenticate, authorize("ADMIN", "STAFF"));
assignmentDamagesRouter.post("/", asyncHandler(async (req, res) => {
  const assignment = await prisma.staffAssignment.findUnique({ where: { id: req.params.id! }, include: { photos: true } });
  if (!assignment) throw new ApiError(404, "Khong tim thay ca lam viec");
  if (req.auth!.role !== "ADMIN" && assignment.staffId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen bao cao ca nay");
  if (!assignment.photos.some((photo) => photo.type === "DAMAGE_ISSUE")) throw new ApiError(422, "Can tai it nhat mot anh hu hai truoc khi gui bao cao");
  const input = z.object({ description: z.string().min(10), quantity: z.number().int().positive(), estimatedCost: z.number().nonnegative().optional() }).parse(req.body);
  const data = await prisma.$transaction(async (tx) => {
    const current = await tx.staffAssignment.findUniqueOrThrow({ where: { id: assignment.id }, include: { photos: true } });
    if (req.auth!.role !== "ADMIN" && current.staffId !== req.auth!.userId) throw new ApiError(403, "Ca vừa được phân công cho người khác.");
    if (!current.photos.some((photo) => photo.type === "DAMAGE_ISSUE")) throw new ApiError(422, "Cần ảnh hư hại trước khi gửi báo cáo.");
    await assertDamageOpen(tx, assignment.contractId);
    return tx.damageReport.create({ data: { ...input, assignmentId: assignment.id, contractId: assignment.contractId, reporterId: req.auth!.userId } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.status(201).json({ success: true, data });
}));

const router = Router();
router.use(authenticate, authorize("ADMIN", "STAFF"));
router.get("/", asyncHandler(async (req, res) => {
  const data = await prisma.damageReport.findMany({
    where: req.auth!.role === "ADMIN" ? undefined : { reporterId: req.auth!.userId },
    include: { reporter: { select: { id: true, fullName: true } }, assignment: { include: { photos: { where: { type: "DAMAGE_ISSUE" } } } }, contract: true, costItems: true },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data });
}));
router.get("/:id", asyncHandler(async (req, res) => {
  const data = await prisma.damageReport.findUnique({ where: { id: req.params.id! }, include: { reporter: { select: { id: true, fullName: true } }, assignment: { include: { photos: { where: { type: "DAMAGE_ISSUE" } } } }, contract: true, costItems: true } });
  if (!data) throw new ApiError(404, "Khong tim thay bao cao");
  if (req.auth!.role !== "ADMIN" && data.reporterId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen xem bao cao");
  res.json({ success: true, data });
}));
router.patch("/:id", asyncHandler(async (req, res) => {
  const existing = await prisma.damageReport.findUnique({ where: { id: req.params.id! } });
  if (!existing) throw new ApiError(404, "Khong tim thay bao cao");
  if (req.auth!.role !== "ADMIN" && existing.reporterId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen sua bao cao");
  if (req.auth!.role !== "ADMIN" && existing.status !== "PENDING") throw new ApiError(409, "Bao cao dang duoc xu ly va khong the sua");
  const input = z.object({ description: z.string().min(10).optional(), quantity: z.number().int().positive().optional(), estimatedCost: z.number().nonnegative().nullable().optional() }).parse(req.body);
  const data = await editDamage(existing.id, async (tx, report) => {
    if (req.auth!.role !== "ADMIN" && report.status !== "PENDING") throw new ApiError(409, "Báo cáo đang được xử lý và không thể sửa.");
    return tx.damageReport.update({ where: { id: report.id }, data: input });
  });
  res.json({ success: true, data });
}));
router.patch("/:id/review", authorize("ADMIN"), asyncHandler(async (req, res) => {
  const input = z.object({ status: z.enum(["PENDING", "REVIEWING", "APPROVED", "REJECTED", "RESOLVED"]), approvedCost: z.number().int().min(0).max(999999999999).nullable().optional(), reviewNote: z.string().max(2000).nullable().optional() }).parse(req.body);
  const data = await editDamage(req.params.id!, async (tx, report) => {
    if (["APPROVED", "RESOLVED"].includes(input.status) && (input.approvedCost === null || (input.approvedCost === undefined && report.approvedCost === null))) throw new ApiError(422, "Cần nhập tổng chi phí bồi thường được duyệt (0 nếu không thu).");
    return tx.damageReport.update({ where: { id: report.id }, data: input });
  });
  res.json({ success: true, data });
}));
router.post("/:id/cost-items", authorize("ADMIN"), asyncHandler(async (req, res) => {
  const input = z.object({ description: z.string().min(2), amount: z.number().nonnegative() }).parse(req.body);
  const data = await editDamage(req.params.id!, (tx) => tx.damageCostItem.create({ data: { damageReportId: req.params.id!, ...input } }));
  res.status(201).json({ success: true, data });
}));
router.delete("/:id/cost-items/:itemId", authorize("ADMIN"), asyncHandler(async (req, res) => {
  await editDamage(req.params.id!, (tx) => tx.damageCostItem.deleteMany({ where: { id: req.params.itemId!, damageReportId: req.params.id! } }));
  res.status(204).send();
}));

export { router as damagesRouter };
