// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: http, errorMessage: (error: any) => error.response?.data?.message || error.message }));
import { CreateContractPage } from "./CreateContractPage";
let root: Root; let container: HTMLDivElement; let client: QueryClient;
beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  HTMLElement.prototype.scrollIntoView = vi.fn();
  vi.resetAllMocks();
  http.get.mockImplementation(async (url: string) => ({ data: { data: url === "/packages" ? [{ id: "package-1", name: "Gói kiểm thử", standardTables: 20, basePrice: 20000, packageItems: [] }] : url === "/menu-combos" ? [{ id: "menu-1", groupName: "Bộ thực đơn", name: "Combo kiểm thử", pricePerTable: 1000, dishes: [] }] : [] } }));
  http.post.mockResolvedValue({ data: { data: { id: "created-1" } } });
  client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  container = document.createElement("div"); document.body.append(container); root = createRoot(container);
  await act(async () => { root.render(<QueryClientProvider client={client}><MemoryRouter initialEntries={["/customer/contracts/new"]}><Routes><Route path="/customer/contracts/new" element={<CreateContractPage />} /><Route path="/customer/contracts/:id" element={<p>Đã tạo hợp đồng</p>} /></Routes></MemoryRouter></QueryClientProvider>); });
  await vi.waitFor(async () => { await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); }); expect(container.textContent).toContain("Gói kiểm thử"); });
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); client.clear(); vi.unstubAllGlobals(); });
const fill = async (name: string, value: string) => {
  const element = container.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  await act(async () => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(element, value); element.dispatchEvent(new Event("input", { bubbles: true })); });
};
const complete = async () => {
  await act(async () => { [...container.querySelectorAll("button")].find((button) => button.textContent?.includes("Gói kiểm thử"))!.click(); });
  await act(async () => { const menu = container.querySelector("select")!; menu.value = "menu-1"; menu.dispatchEvent(new Event("change", { bubbles: true })); });
  for (const [name, value] of Object.entries({ setupDate: "2099-12-19T08:00", eventDate: "2099-12-20T10:00", hostName: "Nguyễn Văn An", hostPhone: "2312344332", address: "Điện Bàn Bắc, Đà Nẵng" })) await fill(name, value);
};
it("form gửi được số điện thoại người dùng cung cấp và điều hướng sau khi tạo", async () => {
  await complete();
  await act(async () => { container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  expect(http.post).toHaveBeenCalledWith("/contracts", expect.objectContaining({ hostPhone: "2312344332", setupDate: "2099-12-19T08:00", eventDate: "2099-12-20T10:00", address: "Điện Bàn Bắc, Đà Nẵng" }));
  await vi.waitFor(async () => { await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); }); expect(container.textContent).toContain("Đã tạo hợp đồng"); });
});
it("phản hồi 422 hiển thị đúng trường lỗi và đưa con trỏ tới trường đó", async () => {
  const response = { status: 422, data: { message: "Dữ liệu không hợp lệ.", details: { fieldErrors: { address: ["Vui lòng kiểm tra địa chỉ tổ chức."] } } } };
  http.post.mockRejectedValue(new AxiosError("Validation failed", "ERR_BAD_REQUEST", undefined, undefined, response as any));
  await complete();
  await act(async () => { container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  await vi.waitFor(async () => { await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); }); expect(container.querySelector("#address-error")?.textContent).toBe("Vui lòng kiểm tra địa chỉ tổ chức."); });
  expect(container.querySelector('[name="address"]')?.getAttribute("aria-invalid")).toBe("true");
  expect(document.activeElement?.getAttribute("name")).toBe("address");
});
it("chọn combo có giá cũ không làm tăng tổng dự toán và tiền cọc", async () => {
  await complete();
  const summary = container.textContent!;
  expect(summary).toMatch(/Đã gồm trong gói, không phụ thu/);
  expect(summary).not.toMatch(/1\.000.*\/bàn/);
  const totalLabel = [...container.querySelectorAll("div")].find((element) => element.textContent === "Tổng tạm tính");
  expect(totalLabel?.parentElement?.textContent).toMatch(/20\.000/);
  expect(container.textContent).toMatch(/Cọc dự kiến 50%: 10\.000/);
  await act(async () => { client.setQueryData(["menu-combos"], [{ id: "menu-1", groupName: "Bộ thực đơn", name: "Combo kiểm thử", pricePerTable: 1000, dishes: [] }, { id: "menu-2", groupName: "Bộ thực đơn", name: "Combo cao hơn", pricePerTable: 9000000, dishes: [] }]); });
  await act(async () => { const menu = container.querySelector("select")!; menu.value = "menu-2"; menu.dispatchEvent(new Event("change", { bubbles: true })); });
  expect(totalLabel?.parentElement?.textContent).toMatch(/20\.000/);
  expect(container.textContent).toMatch(/Cọc dự kiến 50%: 10\.000/);
});
