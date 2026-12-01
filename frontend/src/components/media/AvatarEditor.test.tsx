// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
const http = vi.hoisted(() => ({ post: vi.fn(), delete: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: http, errorMessage: (error: Error) => error.message }));
import { AvatarEditor } from "./AvatarEditor";
import { UserAvatar } from "./UserAvatar";
import type { User } from "@/types";
const user: User = { id: "staff", fullName: "Lan", email: "qa@example.test", status: "ACTIVE", role: { code: "STAFF", name: "Nhân viên" } };
let root: Root, container: HTMLDivElement, client: QueryClient;
beforeEach(() => {
  vi.resetAllMocks(); vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: vi.fn(() => "blob:avatar"), revokeObjectURL: vi.fn() }));
  const OriginalFormData = FormData;
  vi.stubGlobal("FormData", class extends OriginalFormData { constructor(form?: HTMLFormElement) { super(form); const file = form?.querySelector<HTMLInputElement>('input[type="file"]')?.files?.[0]; if (file) this.set("avatar", file); } });
  client = new QueryClient({ defaultOptions: { mutations: { retry: false } } }); container = document.createElement("div"); document.body.append(container); root = createRoot(container);
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); client.clear(); vi.unstubAllGlobals(); });
const render = (element: React.ReactNode) => act(async () => root.render(<QueryClientProvider client={client}>{element}</QueryClientProvider>));
it("xem trước và gửi file thiết bị, không yêu cầu URL", async () => {
  const onSaved = vi.fn(); http.post.mockResolvedValue({ data: { data: { ...user, avatarUrl: "/uploads/avatar.png" } } });
  await render(<AvatarEditor user={user} onSaved={onSaved} />); expect(container.querySelector('[name="imageUrl"]')).toBeNull();
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!; const file = new File(["png"], "avatar.png", { type: "image/png" });
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  await act(async () => input.dispatchEvent(new Event("change", { bubbles: true }))); expect(container.querySelector('img[src="blob:avatar"]')).not.toBeNull();
  await act(async () => container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ avatarUrl: "/uploads/avatar.png" })));
  expect(http.post.mock.calls[0][0]).toBe("/auth/avatar"); expect([...http.post.mock.calls[0][1].entries()][0]).toEqual(["avatar", file]);
});
it("admin dùng endpoint tài khoản đang sửa để gỡ ảnh", async () => {
  const onSaved = vi.fn(); http.delete.mockResolvedValue({ data: { data: { ...user, avatarUrl: null } } });
  await render(<AvatarEditor user={{ ...user, avatarUrl: "/uploads/old.png" }} endpoint="/users/staff/avatar" onSaved={onSaved} />);
  await act(async () => [...container.querySelectorAll("button")].find(button => button.textContent === "Gỡ ảnh đại diện")!.click());
  await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ avatarUrl: null }))); expect(http.delete).toHaveBeenCalledWith("/users/staff/avatar");
});
it("chưa chọn file thì báo lỗi và không gọi API", async () => {
  const onSaved = vi.fn(); await render(<AvatarEditor user={user} onSaved={onSaved} />);
  await act(async () => container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  expect(container.textContent).toContain("Vui lòng chọn ảnh đại diện"); expect(onSaved).not.toHaveBeenCalled(); expect(http.post).not.toHaveBeenCalled();
});
it("ảnh lỗi hoặc chưa có ảnh thì hiện chữ cái; đổi URL thì tải ảnh mới", async () => {
  await render(<UserAvatar user={{ ...user, avatarUrl: "/uploads/bad.png" }} />);
  await act(async () => container.querySelector("img")!.dispatchEvent(new Event("error")));
  expect(container.querySelector("img")).toBeNull(); expect(container.textContent).toBe("L");
  await render(<UserAvatar user={{ ...user, avatarUrl: "/uploads/new.png" }} />); expect(container.querySelector("img")?.getAttribute("src")).toContain("/uploads/new.png");
});
