export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
export const assertImageFile = (file: File) => {
  if (!IMAGE_ACCEPT.split(",").includes(file.type)) throw new Error("Chọn ảnh JPG, PNG hoặc WebP. Nếu là HEIC, hãy đổi sang JPG trước khi tải.");
  if (file.size <= 0 || file.size > 8 * 1024 * 1024) throw new Error("Ảnh phải có dung lượng lớn hơn 0 và không quá 8 MB.");
};
export const imageRequestBody = (body: Record<string, unknown>, file: FormDataEntryValue | null | undefined, field = "image"): Record<string, unknown> | FormData => {
  if (!(file instanceof File) || !file.size) return body;
  assertImageFile(file);
  const form = new FormData();
  for (const [key, value] of Object.entries(body)) if (value !== undefined && !(value instanceof File)) form.append(key, value === null ? "" : String(value));
  form.append(field, file);
  return form;
};
