import { beforeEach, expect, it, vi } from "vitest";
const io = vi.hoisted(() => ({ unlink: vi.fn(), readFile: vi.fn() }));
vi.mock("node:fs/promises", () => io);
import { assertStoredImageUrl, deleteStoredImage, loadStoredImage } from "../src/services/storage.service.js";
beforeEach(() => { vi.resetAllMocks(); io.unlink.mockResolvedValue(undefined); });
it.each(["https://example.test/photo.png", "/uploads/../secret.png", "/uploads/x.png?path=secret", "/uploads/a.svg", "/uploads/a.png/other"])("không đọc hoặc xóa đường dẫn không thuộc kho: %s", async (url) => {
  expect(() => assertStoredImageUrl(url)).toThrow();
  await deleteStoredImage(url);
  expect(io.unlink).not.toHaveBeenCalled();
  await expect(loadStoredImage(url)).rejects.toThrow();
  expect(io.readFile).not.toHaveBeenCalled();
});
it("chỉ xóa file cục bộ đúng định dạng trong uploads", async () => {
  await deleteStoredImage("/uploads/abc-123.png");
  expect(io.unlink).toHaveBeenCalledWith(expect.stringMatching(/[\\/]uploads[\\/]abc-123\.png$/));
});
