// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
const http = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: http, errorMessage: (error: Error) => error.message }));
import { AdminWebsiteFaqPage } from "./AdminWebsiteFaqPage";
let root: Root, container: HTMLDivElement, client: QueryClient;
beforeEach(() => { vi.resetAllMocks(); vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } }); container = document.createElement("div"); document.body.append(container); root = createRoot(container); http.get.mockResolvedValue({ data: { data: [{ id: "web", question: "Gói cưới bao gồm gì?", answer: "Có thực đơn, âm thanh và ánh sáng.", sortOrder: 0, isActive: true }] } }); http.patch.mockResolvedValue({ data: {} }); });
afterEach(async () => { await act(async () => root.unmount()); container.remove(); client.clear(); vi.unstubAllGlobals(); });
const render = () => act(async () => root.render(<QueryClientProvider client={client}><AdminWebsiteFaqPage /></QueryClientProvider>));
const waitFor = (check: () => void) => vi.waitFor(async () => { await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); }); check(); });
it("màn hình FAQ web có câu trả lời/thứ tự/hiển thị, không có trường huấn luyện", async () => {
  await render(); await waitFor(() => expect(container.textContent).toContain("Gói cưới bao gồm gì?"));
  await act(async () => [...container.querySelectorAll("button")].find(button => button.textContent === "Sửa")!.click());
  expect(http.get).toHaveBeenCalledWith("/faqs/admin/all"); expect(container.querySelector('[name="answer"]')).not.toBeNull(); expect(container.querySelector('[name="sortOrder"]')).not.toBeNull();
  expect(container.querySelector('[name="keywords"]')).toBeNull(); expect(container.querySelector('[name="approved"]')).toBeNull();
});
it("ẩn câu hỏi chỉ gọi FAQ web và làm mới bộ nhớ FAQ web", async () => {
  const invalidate = vi.spyOn(client, "invalidateQueries"); await render(); await waitFor(() => expect(container.textContent).toContain("Gói cưới bao gồm gì?"));
  await act(async () => [...container.querySelectorAll("button")].find(button => button.textContent === "Ẩn")!.click());
  await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ["website-faqs"] }));
  expect(http.patch).toHaveBeenCalledWith("/faqs/web", { isActive: false }); expect(invalidate).not.toHaveBeenCalledWith({ queryKey: ["chatbot-knowledge"] });
});
