import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";
import { recordAttendance } from "../services/attendance.service.js";

const router = Router();
router.use(authenticate, authorize("ADMIN", "STAFF"));
router.get("/", asyncHandler(async (req, res) => {
  const input = z.object({ month: z.coerce.number().int().min(1).max(12), year: z.coerce.number().int().min(2000).max(2100), staffId: z.string().min(1).optional(), status: z.enum(["NONE", "PENDING", "APPROVED", "REJECTED"]).optional() }).parse(req.query);
  const start = new Date(`${input.year}-${String(input.month).padStart(2, "0")}-01T00:00:00+07:00`);
  const next = input.month === 12 ? `${input.year + 1}-01` : `${input.year}-${String(input.month + 1).padStart(2, "0")}`;
  const data = await prisma.staffAssignment.findMany({
    where: {
      startTime: { gte: start, lt: new Date(`${next}-01T00:00:00+07:00`) },
      staffId: req.auth!.role === "STAFF" ? req.auth!.userId : input.staffId,
      ...(input.status ? { attendance: input.status === "NONE" ? { is: null } : { is: { status: input.status } } } : {}),
    },
    select: { id: true, title: true, startTime: true, endTime: true, status: true, staff: { select: { id: true, fullName: true } }, contract: { select: { contractCode: true, status: true } }, attendance: { include: { reviewer: { select: { id: true, fullName: true } } } } },
    orderBy: [{ startTime: "asc" }, { id: "asc" }],
  });
  res.json({ success: true, data });
}));
router.post("/:assignmentId/submit", authorize("STAFF"), asyncHandler(async (req, res) => {
  const data = await recordAttendance(z.string().min(1).parse(req.params.assignmentId), req.auth!.userId);
  res.status(201).json({ success: true, data });
}));
router.post("/:assignmentId/review", authorize("ADMIN"), asyncHandler(async (req, res) => {
  const input = z.object({ status: z.enum(["APPROVED", "REJECTED"]), reason: z.string().trim().max(1000).optional() }).parse(req.body);
  res.json({ success: true, data: await recordAttendance(z.string().min(1).parse(req.params.assignmentId), req.auth!.userId, input.status, input.reason) });
}));
export { router as attendanceRouter };
