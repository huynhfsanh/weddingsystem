import { Router } from "express";
import multer from "multer";

import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { deleteStoredImage, storeMedia } from "../services/storage.service.js";
import { formBoolean } from "../validators/image-input.js";

const router = Router();

const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 150 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm", "video/ogg", "video/quicktime"];
    if (!allowed.includes(file.mimetype)) {
      callback(new ApiError(415, "Chi chap nhan anh JPG, PNG, WebP hoac video MP4, WebM"));
      return;
    }
    callback(null, true);
  },
});
const contentSchema = z.object({
  key: z.string().trim().min(2).max(150),
  section: z.string().trim().min(2).max(80),
  label: z.string().trim().min(2).max(200),
  type: z.preprocess((value) => String(value || "TEXT").toUpperCase(), z.enum(["TEXT", "IMAGE", "VIDEO"])).default("TEXT"),
  value: z.string().trim().min(1).max(5000),
  altText: z.string().trim().max(255).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: formBoolean.default(true),
});

const publicSelect = { key: true, section: true, label: true, type: true, value: true, altText: true, sortOrder: true } as const;
const checkContentFile = (type: string, file: Express.Multer.File) => {
  if (type === "TEXT") throw new ApiError(422, "Chỉ tải file cho nội dung ảnh hoặc video.");
  if ((type === "VIDEO") !== file.mimetype.startsWith("video/")) throw new ApiError(422, "File không phù hợp với loại nội dung.");
  if (type === "IMAGE" && file.size > 8 * 1024 * 1024) throw new ApiError(413, "Ảnh vượt giới hạn 8 MB.");
};

router.get("/", asyncHandler(async (req, res) => {
  const section = z.string().trim().max(80).optional().parse(req.query.section);
  const data = await prisma.siteContent.findMany({ where: { isActive: true, ...(section ? { section } : {}) }, select: publicSelect, orderBy: [{ section: "asc" }, { sortOrder: "asc" }, { key: "asc" }] });
  res.json({ success: true, data });
}));

router.use(authenticate, authorize("ADMIN"));
router.get("/admin/all", asyncHandler(async (_req, res) => {
  const data = await prisma.siteContent.findMany({ orderBy: [{ section: "asc" }, { sortOrder: "asc" }, { key: "asc" }] });
  res.json({ success: true, data });
}));
router.patch("/:id", asyncHandler(async (req, res) => {
  const input = contentSchema.partial().extend({
    type: z.preprocess((value) => String(value).toUpperCase(), z.enum(["TEXT", "IMAGE", "VIDEO"])).optional(),
    sortOrder: z.coerce.number().int().min(0).optional(),
    isActive: formBoolean.optional(),
  }).parse(req.body);
  const data = await prisma.siteContent.update({ where: { id: req.params.id! }, data: input });
  res.json({ success: true, data });
}));
router.post("/:id/media", mediaUpload.single("file"), asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(422, "Vui long chon file anh hoac video");
  const current = await prisma.siteContent.findUnique({ where: { id: req.params.id! } });
  if (!current) throw new ApiError(404, "Khong tim thay noi dung");
  checkContentFile(current.type, req.file);
  const stored = await storeMedia(req.file);
  const data = await prisma.siteContent.update({ where: { id: current.id }, data: { value: stored.url } });
  if (current.value.startsWith("/uploads/")) await deleteStoredImage(current.value);
  res.json({ success: true, data });
}));
router.post("/", mediaUpload.single("file"), asyncHandler(async (req, res) => {
  if (!req.file) {
    const data = await prisma.siteContent.create({ data: contentSchema.parse(req.body) });
    res.status(201).json({ success: true, data }); return;
  }
  const input = contentSchema.omit({ value: true }).parse(req.body);
  checkContentFile(input.type, req.file);
  const stored = await storeMedia(req.file);
  try {
    const data = await prisma.siteContent.create({ data: { ...input, value: stored.url } });
    res.status(201).json({ success: true, data });
  } catch (error) { await deleteStoredImage(stored.url).catch(() => undefined); throw error; }
}));
export { router as siteContentRouter };
