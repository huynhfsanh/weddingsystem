import { z } from "zod";
import { storeImage, deleteStoredImage } from "../services/storage.service.js";

export const imageReference = z.string().url().or(z.string().regex(/^\/uploads\/[a-zA-Z0-9-]+\.(?:jpg|png|webp)$/));
export const optionalImageReference = z.preprocess((value) => value === "" ? null : value, imageReference.nullable()).optional();
export const formBoolean = z.preprocess((value) => value === "true" ? true : value === "false" ? false : value, z.boolean());
export const withStoredImage = async <T>(file: Express.Multer.File | undefined, save: (url?: string) => Promise<T>): Promise<T> => {
  if (!file) return save();
  const stored = await storeImage(file);
  try { return await save(stored.url); }
  catch (error) { await deleteStoredImage(stored.url).catch(() => undefined); throw error; }
};
