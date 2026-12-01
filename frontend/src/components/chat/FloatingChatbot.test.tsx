// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), delete: vi.fn(), user: { id: "owner", role: { code: "CUSTOMER" } } as any }));
vi.mock("@/lib/api", () => ({ api: state, errorMessage: (e: Error) => e.message }));
vi.mock("@/features/auth/AuthContext", () => ({ useAuth: () => ({ user: state.user }) }));
import { FloatingChatbot } from "./FloatingChatbot";
let root: Root; let container: HTMLDivElement; let client: QueryClient;
beforeEach(() => {
  vi.resetAllMocks(); vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); state.user = { id: "owner", role: { code: "CUSTOMER" } };
  Element.prototype.scrollIntoView = vi.fn();
  state.get.mockImplementation(async (path: string) => ({ data: { data: path === "/chatbot/conversations" ? [{ id: "mine", title: "Tư vấn", messages: [] }] : { id: "mine", messages: [] } } }));
  state.post.mockResolvedValue({ data: { data: { id: "answer", content: "Trả lời", role: "ASSISTANT" } } });
  container = document.createElement("div"); document.body.append(container); root = createRoot(container);
  client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
});
afterEach(async () => { await act(async () => root.unmount()); client.clear(); container.remove(); vi.unstubAllGlobals(); });
const waitFor = (assertion: () => void) => vi.waitFor(async () => { await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); }); assertion(); });
const render = () => act(async () => root.render(<QueryClientProvider client={client}><MemoryRouter><FloatingChatbot /></MemoryRouter></QueryClientProvider>));
const button = (label: string) => container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
const open = async () => { await render(); await act(async () => button("Mở trợ lý Green Wedding").click()); await waitFor(() => expect(container.querySelector<HTMLInputElement>("input[name=message]")?.disabled).toBe(false)); };
const sendQuestion = async () => {
  await act(async () => {
    const input = container.querySelector<HTMLInputElement>("input[name=message]")!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "Tư vấn 20 bàn");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await act(async () => container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
};
it("dùng GIF đính kèm và có liên kết tới các bước tiếp theo", async () => { await open(); expect(container.querySelector("img")?.getAttribute("src")).toMatch(/green-wedding-chatbot\.gif/); expect(container.querySelector('a[href="/customer/contracts/new"]')?.textContent).toBe("Chọn thực đơn"); expect(container.querySelector('a[href="/customer/contact"]')).not.toBeNull(); });
it("hiển thị câu đã gửi, trạng thái trả lời và chặn gửi trùng", async () => {
  let complete!: (value: unknown) => void; state.post.mockImplementation(() => new Promise((resolve) => { complete = resolve; }));
  await open(); await sendQuestion();
  await waitFor(() => expect(state.post).toHaveBeenCalledTimes(1));
  expect(container.textContent).toMatch(/Tư vấn 20 bàn/); expect(container.textContent).toMatch(/Trợ lý đang trả lời/); expect(button("Gửi").disabled).toBe(true);
  await act(async () => container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
  expect(state.post).toHaveBeenCalledTimes(1);
  await act(async () => complete({ data: { data: { content: "Trả lời" } } }));
});
it("lỗi vẫn giữ câu hỏi, gửi lại cùng mã và báo khi dùng dự phòng", async () => {
  state.post.mockRejectedValueOnce(new Error("Mất kết nối")).mockResolvedValueOnce({ data: { data: { content: "Dự phòng", notice: "AI chưa trả lời được; đang dùng dữ liệu hệ thống." } } });
  await open(); await sendQuestion(); await waitFor(() => expect(container.textContent).toMatch(/Mất kết nối/));
  expect(container.textContent).toMatch(/Tư vấn 20 bàn/);
  await act(async () => [...container.querySelectorAll("button")].find((b) => b.textContent === "Gửi lại câu hỏi")!.click());
  await waitFor(() => expect(state.post).toHaveBeenCalledTimes(2));
  expect(state.post.mock.calls[1]![1]).toEqual(state.post.mock.calls[0]![1]);
  expect(state.post.mock.calls[1]![1]).toMatchObject({ message: "Tư vấn 20 bàn", requestId: expect.any(String) });
  await waitFor(() => expect(container.textContent).toMatch(/AI chưa trả lời được/));
});
it("đăng xuất không hiển thị lịch sử hội thoại trước", async () => { state.get.mockImplementation(async (path: string) => ({ data: { data: path === "/chatbot/conversations" ? [{ id: "mine", title: "Tư vấn" }] : { id: "mine", messages: [{ id: "private", role: "USER", content: "Nội dung riêng" }] } } })); await open(); await waitFor(() => expect(container.textContent).toMatch(/Nội dung riêng/)); state.user = null; await render(); expect(container.textContent).not.toMatch(/Nội dung riêng/); expect(container.textContent).toMatch(/Đăng nhập để trò chuyện/); });
it("xóa hội thoại không chọn lại bản đã xóa từ cache", async () => {
  let items = [{ id: "mine", title: "Hội thoại một" }, { id: "second", title: "Hội thoại hai" }];
  state.get.mockImplementation(async (path: string) => ({ data: { data: path === "/chatbot/conversations" ? [...items] : { id: path.split("/").at(-1), messages: [] } } }));
  state.delete.mockImplementation(async () => { items = items.filter((item) => item.id !== "mine"); });
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  try { await open(); await act(async () => button("Xóa hội thoại").click()); await waitFor(() => expect(container.querySelector<HTMLSelectElement>("select")?.value).toBe("second")); expect(state.delete).toHaveBeenCalledWith("/chatbot/conversations/mine"); expect(container.querySelector('option[value="mine"]')).toBeNull(); }
  finally { confirm.mockRestore(); }
});
