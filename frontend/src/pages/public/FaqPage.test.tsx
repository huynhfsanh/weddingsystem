// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: http, errorMessage: (error: Error) => error.message }));
import { FaqPage } from "./FaqPage";
let container: HTMLDivElement, root: Root, client: QueryClient;
beforeEach(() => { vi.resetAllMocks(); vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); container = document.createElement("div"); document.body.append(container); root = createRoot(container); });
afterEach(async () => { await act(async () => root.unmount()); client.clear(); container.remove(); vi.unstubAllGlobals(); });
const render = () => act(async () => root.render(<QueryClientProvider client={client}><MemoryRouter initialEntries={["/customer/faq"]}><FaqPage /></MemoryRouter></QueryClientProvider>));
const waitFor = (check: () => void) => vi.waitFor(async () => { await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); }); check(); });
const search = (value: string) => act(async () => { const input = container.querySelector("input")!; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value); input.dispatchEvent(new Event("input", { bubbles: true })); });
it("hiển thị FAQ thật, tìm không dấu và mở câu trả lời khớp", async () => {
  http.get.mockResolvedValue({ data: { data: [{ id: "cash", question: "Có thanh toán tiền mặt không?", answer: "Có, liên hệ nhân viên." }, { id: "menu", question: "Gói cưới đã có thực đơn chưa?", answer: "Đã gồm một combo thực đơn." }] } });
  await render(); await waitFor(() => expect(container.querySelectorAll("details")).toHaveLength(2));
  await search("  TIEN MAT  "); expect(container.querySelectorAll("details")).toHaveLength(1); expect(container.querySelector("details")!.open).toBe(true);
  expect(container.textContent).toContain("1 câu hỏi phù hợp");
  expect(http.get).toHaveBeenCalledWith("/faqs");
});
it("không có kết quả thì xem lại toàn bộ, không mất FAQ gốc", async () => {
  http.get.mockResolvedValue({ data: { data: [{ id: "one", question: "Gói cưới bao gồm gì?", answer: "Thực đơn, âm thanh và ánh sáng." }] } });
  await render(); await waitFor(() => expect(container.querySelector("details")).not.toBeNull()); await search("zzzz");
  expect(container.textContent).toContain("Chưa tìm thấy câu hỏi phù hợp");
  await act(async () => [...container.querySelectorAll("button")].find(button => button.textContent === "Xem tất cả câu hỏi")!.click());
  expect(container.querySelectorAll("details")).toHaveLength(1);
});
it("chưa có FAQ thì hướng dẫn liên hệ, không hiện xóa tìm kiếm hoặc số 0 gây hiểu nhầm", async () => {
  http.get.mockResolvedValue({ data: { data: [] } }); await render();
  await waitFor(() => expect(container.textContent).toContain("Bạn cần hỗ trợ về tiệc cưới?"));
  expect(container.textContent).not.toMatch(/Không tìm thấy|Xóa tìm kiếm|0 câu hỏi/);
  expect(container.querySelector('a[href="/customer/contact"]')).not.toBeNull(); expect(container.querySelector("input")!.disabled).toBe(true);
});
