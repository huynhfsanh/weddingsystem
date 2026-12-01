// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { DeviceImageField } from "./DeviceImageField";
import { imageRequestBody } from "@/lib/image-upload";
let root: Root, container: HTMLDivElement;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: vi.fn(() => "blob:preview"), revokeObjectURL: vi.fn() }));
  container = document.createElement("div"); document.body.append(container); root = createRoot(container);
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
const render = (url = "") => act(async () => root.render(<form><DeviceImageField required defaultUrl={url} /><button>Lưu</button></form>));
const select = async (file: File) => {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  await act(async () => input.dispatchEvent(new Event("change", { bubbles: true })));
  return input;
};
it("chọn ảnh thiết bị thì xem trước và không bắt nhập URL", async () => {
  await render(); await select(new File(["png"], "anh.png", { type: "image/png" }));
  expect(container.querySelector("img")?.getAttribute("src")).toBe("blob:preview");
  const url = container.querySelector<HTMLInputElement>('input[name="imageUrl"]')!;
  expect(url.disabled).toBe(true); expect(url.required).toBe(false); expect(container.querySelector("form")!.checkValidity()).toBe(true);
});
it.each([{ type: "image/heic", size: 1 }, { type: "image/png", size: 8 * 1024 * 1024 + 1 }])("chặn ảnh sai loại hoặc quá dung lượng: $type/$size", async ({ type, size }) => {
  await render(); const file = new File([new Uint8Array(size)], "anh", { type }); const input = await select(file);
  expect(input.validity.customError).toBe(true); expect(container.querySelector('[role="alert"]')).not.toBeNull(); expect(container.querySelector("img")).toBeNull();
});
it("lưu xong ảnh mới thì xóa file đã chọn, reset form và thu hồi preview", async () => {
  await render("/uploads/old.png"); await select(new File(["png"], "anh.png", { type: "image/png" }));
  await render("/uploads/new.png"); expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  expect(container.querySelector<HTMLInputElement>('input[name="imageUrl"]')!.value).toBe("/uploads/new.png");
  expect(container.textContent).not.toContain("Bỏ file đã chọn");
  await select(new File(["png"], "anh.png", { type: "image/png" }));
  await act(async () => container.querySelector("form")!.reset());
  expect(container.querySelector<HTMLInputElement>('input[name="imageUrl"]')!.disabled).toBe(false);
});
it("gửi ảnh và các trường boolean cùng một FormData, JSON vẫn dùng được", () => {
  const file = new File(["png"], "anh.png", { type: "image/png" });
  const body = imageRequestBody({ name: "Món gà", isActive: false, imageUrl: null, omitted: undefined }, file) as FormData;
  expect(body.get("image")).toBe(file); expect(body.get("isActive")).toBe("false"); expect(body.has("omitted")).toBe(false);
  const json = { imageUrl: "/uploads/old.png" }; expect(imageRequestBody(json, null)).toBe(json);
});
