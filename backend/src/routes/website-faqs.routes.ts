import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();
const schema = z.object({ question: z.string().trim().min(5).max(500), answer: z.string().trim().min(5).max(6000), isActive: z.boolean().optional(), sortOrder: z.number().int().min(0).optional() });
router.get("/", asyncHandler(async (_req, res) => {
  const data = await prisma.websiteFaq.findMany({ where: { isActive: true }, select: { id: true, question: true, answer: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }] });
  res.json({ success: true, data });
}));
router.use(authenticate, authorize("ADMIN"));
router.get("/admin/all", asyncHandler(async (_req, res) => res.json({ success: true, data: await prisma.websiteFaq.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }] }) })));
router.post("/", asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await prisma.websiteFaq.create({ data: schema.parse(req.body) }) })));
router.patch("/:id", asyncHandler(async (req, res) => res.json({ success: true, data: await prisma.websiteFaq.update({ where: { id: req.params.id! }, data: schema.partial().parse(req.body) }) })));
router.delete("/:id", asyncHandler(async (req, res) => {
  await prisma.websiteFaq.update({ where: { id: req.params.id! }, data: { isActive: false } }); res.status(204).send();
}));
export { router as websiteFaqsRouter };
