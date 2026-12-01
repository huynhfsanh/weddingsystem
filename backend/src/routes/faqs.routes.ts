import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { dateTimeInput } from "../utils/date-input.js";

const router = Router();
const schema = z.object({ question: z.string().trim().min(5).max(500), answer: z.string().trim().min(5).max(6000), keywords: z.string().trim().min(2).max(1000), isActive: z.boolean().optional(), source: z.string().trim().max(500).nullable().optional(), approved: z.boolean().optional(), effectiveFrom: dateTimeInput.nullable().optional(), effectiveUntil: dateTimeInput.nullable().optional() });
router.get("/", asyncHandler(async (_req, res) => {
  const now = new Date();
  res.json({ success: true, data: await prisma.chatbotFaq.findMany({ where: { isActive: true, approvedAt: { not: null }, source: { not: null }, effectiveFrom: { lte: now }, OR: [{ effectiveUntil: null }, { effectiveUntil: { gt: now } }] }, orderBy: { createdAt: "asc" } }) });
}));
router.get("/admin/all", authenticate, authorize("ADMIN"), asyncHandler(async (_req, res) => res.json({ success: true, data: await prisma.chatbotFaq.findMany({ orderBy: [{ isActive: "desc" }, { createdAt: "asc" }] }) })));
router.post("/", authenticate, authorize("ADMIN"), asyncHandler(async (req, res) => {
  const { approved, ...data } = schema.parse(req.body);
  if (approved && (!data.source || !data.effectiveFrom)) throw new ApiError(422, "Cần nguồn nội dung và ngày hiệu lực trước khi duyệt.");
  if (data.effectiveUntil && (!data.effectiveFrom || data.effectiveUntil <= data.effectiveFrom)) throw new ApiError(422, "Ngày hết hiệu lực phải sau ngày bắt đầu.");
  res.status(201).json({ success: true, data: await prisma.chatbotFaq.create({ data: { ...data, approvedAt: approved ? new Date() : null } }) });
}));
router.patch("/:id", authenticate, authorize("ADMIN"), asyncHandler(async (req, res) => {
  const { approved, ...data } = schema.partial().parse(req.body);
  const old = await prisma.chatbotFaq.findUnique({ where: { id: req.params.id! } });
  if (!old) throw new ApiError(404, "Không tìm thấy FAQ.");
  const merged = { ...old, ...data };
  if (approved && (!merged.source || !merged.effectiveFrom)) throw new ApiError(422, "Cần nguồn nội dung và ngày hiệu lực trước khi duyệt.");
  if (merged.effectiveUntil && (!merged.effectiveFrom || merged.effectiveUntil <= merged.effectiveFrom)) throw new ApiError(422, "Ngày hết hiệu lực phải sau ngày bắt đầu.");
  const contentChanged = ["question", "answer", "keywords", "source", "effectiveFrom", "effectiveUntil"].some((key) => key in data);
  res.json({ success: true, data: await prisma.chatbotFaq.update({ where: { id: old.id }, data: { ...data, ...(approved !== undefined || contentChanged ? { approvedAt: approved ? new Date() : null } : {}) } }) });
}));
router.delete("/:id", authenticate, authorize("ADMIN"), asyncHandler(async (req, res) => { await prisma.chatbotFaq.update({ where: { id: req.params.id! }, data: { isActive: false } }); res.status(204).send(); }));

export { router as faqsRouter };
