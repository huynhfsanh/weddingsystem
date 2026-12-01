import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { ApiError } from "../utils/api-error.js";

const imageExtensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const mediaExtensions: Record<string, string> = { ...imageExtensions, "video/mp4": "mp4", "video/webm": "webm", "video/ogg": "ogv", "video/quicktime": "mov" };
const uploadDirectory = () => path.resolve(process.cwd(), "uploads");
const localImage = /^\/uploads\/[a-zA-Z0-9-]+\.(?:jpg|png|webp)$/;
const localMedia = /^\/uploads\/[a-zA-Z0-9-]+\.(?:jpg|png|webp|mp4|webm|ogv|mov)$/;

const store = async (file: Express.Multer.File, media: boolean) => {
  const extension = (media ? mediaExtensions : imageExtensions)[file.mimetype];
  if (!extension) throw new ApiError(415, "Loại file không được hỗ trợ.");
  const limit = file.mimetype.startsWith("image/") ? 8 * 1024 * 1024 : 150 * 1024 * 1024;
  if (file.size <= 0 || file.size > limit) throw new ApiError(413, "Dung lượng file không hợp lệ.");
  const name = `${randomUUID()}.${extension}`;
  await mkdir(uploadDirectory(), { recursive: true });
  await writeFile(path.join(uploadDirectory(), name), file.buffer);
  return { url: `/uploads/${name}`, thumbnailUrl: `/uploads/${name}` };
};
export const storeImage = (file: Express.Multer.File) => store(file, false);
export const storeMedia = (file: Express.Multer.File) => store(file, true);
export const deleteStoredImage = async (url: string) => {
  if (!localMedia.test(url)) return;
  await unlink(path.join(uploadDirectory(), path.basename(url))).catch((error: NodeJS.ErrnoException) => { if (error.code !== "ENOENT") throw error; });
};
export const assertStoredImageUrl = (url: string) => {
  if (!localImage.test(url)) throw new ApiError(422, "Chỉ nhận ảnh được tải lên hệ thống.");
};
export const loadStoredImage = async (url: string) => {
  assertStoredImageUrl(url);
  return readFile(path.join(uploadDirectory(), path.basename(url)));
};
