// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const http = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: http, errorMessage: (e: Error) => e.message }));
vi.mock("@/features/auth/AuthContext", () => ({ useAuth: () => ({}), homeForRole: () => "/" }));
import { ForgotPasswordPage, ResetPasswordPage } from "./AuthPages";
let root: Root, container: HTMLDivElement;
beforeEach(() => { vi.resetAllMocks(); sessionStorage.clear(); vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); container = document.createElement("div"); document.body.append(container); root = createRoot(container); http.post.mockResolvedValue({ data: { message: "Đã gửi nếu email hợp lệ" } }); });
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
const render = async (path: string) => { await act(async () => root.render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/forgot-password" element={<ForgotPasswordPage />} /><Route path="/reset-password" element={<ResetPasswordPage />} /></Routes></MemoryRouter>)); };
const fill = async (input: HTMLInputElement, value: string) => { await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value); input.dispatchEvent(new Event("input", { bubbles: true })); }); };
it("gửi email rồi chuyển sang màn hình OTP và không đưa email lên URL", async () => { await render("/forgot-password"); await fill(container.querySelector('input[type="email"]')!, "qa@example.test"); await act(async () => container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))); expect(http.post).toHaveBeenCalledWith("/auth/forgot-password", { email: "qa@example.test" }, { timeout: 30000 }); expect(container.textContent).toContain("Mã OTP"); expect(sessionStorage.getItem("resetEmail")).toBe("qa@example.test"); });
it("OTP và xác nhận mật khẩu hoạt động khi không có token trên URL", async () => { sessionStorage.setItem("resetEmail", "qa@example.test"); await render("/reset-password"); const inputs = container.querySelectorAll("input"); await fill(inputs[1]!, "123456"); await fill(inputs[2]!, "Password123!"); await fill(inputs[3]!, "Different123!"); await act(async () => container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))); expect(http.post).not.toHaveBeenCalled(); expect(container.textContent).toContain("Mật khẩu xác nhận chưa khớp"); await fill(inputs[3]!, "Password123!"); await act(async () => container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))); expect(http.post).toHaveBeenCalledWith("/auth/reset-password", { email: "qa@example.test", otp: "123456", newPassword: "Password123!" }); expect(sessionStorage.getItem("resetEmail")).toBeNull(); });
