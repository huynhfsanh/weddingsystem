// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: http, errorMessage: (error: Error) => error.message }));
vi.mock("@/features/auth/AuthContext", () => ({ useAuth: () => ({ user: { fullName: "Khách kiểm thử" } }) }));
import { PaymentPage } from "./ContractsPages";
let root: Root; let container: HTMLDivElement; let client: QueryClient; let contract: any;
let syncResult: { synchronized: boolean; message?: string };
beforeEach(() => {
  vi.resetAllMocks(); vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  contract = { id: "contract-1", status: "PENDING_DEPOSIT", signature: { id: "signature-1", signerName: "Khách kiểm thử" }, payments: [{ id: "payment-1", type: "DEPOSIT", status: "PENDING", expectedAmount: 100, receivedAmount: 0, transferContent: "GWTEST123" }] };
  syncResult = { synchronized: true };
  http.get.mockImplementation(async (path: string) => ({ data: { data: path === "/config/public" ? { payment: {}, integrations: { payos: true } } : structuredClone(contract) } }));
  http.post.mockImplementation(async (path: string) => {
    if (path.endsWith("payos-link")) return { data: { data: { accountNumber: "test-account", accountName: "TEST", qrCode: "test-qr", amount: 100, checkoutUrl: "https://pay.example.test/1", description: "GWTEST123" } } };
    if (syncResult.synchronized) { contract.payments[0].status = "SUCCESS"; contract.payments[0].receivedAmount = 100; contract.status = "DEPOSITED"; }
    return { data: syncResult };
  });
  container = document.createElement("div"); document.body.append(container); root = createRoot(container);
  client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
});
afterEach(async () => { await act(async () => root.unmount()); client.clear(); container.remove(); vi.unstubAllGlobals(); });
const waitFor = async (assertion: () => void) => vi.waitFor(async () => { await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); }); assertion(); });
const render = async () => {
  await act(async () => root.render(<QueryClientProvider client={client}><MemoryRouter initialEntries={["/customer/contracts/contract-1/payment"]}><Routes><Route path="/customer/contracts/:id/payment" element={<PaymentPage />} /></Routes></MemoryRouter></QueryClientProvider>));
};
it.each(["CANCELLED", "REJECTED", "COMPLETED"])("hợp đồng %s không hiện QR hoặc tự gọi tạo thanh toán", async (status) => {
  contract.status = status; await render();
  await waitFor(() => expect(container.textContent).toContain("Hợp đồng không còn nhận thanh toán"));
  expect(http.post).not.toHaveBeenCalled(); expect(container.textContent).not.toContain("Kiểm tra trạng thái");
});
it("đồng bộ thành công cập nhật trạng thái mà không hiện lại câu thông báo đã bỏ", async () => {
  await render();
  await waitFor(() => expect([...container.querySelectorAll("button")].find((button) => button.textContent?.includes("Kiểm tra trạng thái"))?.disabled).toBe(false));
  await act(async () => { [...container.querySelectorAll("button")].find((button) => button.textContent?.includes("Kiểm tra trạng thái"))!.click(); });
  await waitFor(() => expect(container.textContent).toContain("Thành công"));
  expect(container.textContent).not.toContain("Thanh toán đã được đồng bộ thành công");
});
it("giao dịch cần đối soát hiển thị đúng thông báo backend", async () => {
  syncResult = { synchronized: false, message: "Giao dịch đã được lưu và cần quản trị viên đối soát." };
  await render();
  await waitFor(() => expect([...container.querySelectorAll("button")].find((button) => button.textContent?.includes("Kiểm tra trạng thái"))?.disabled).toBe(false));
  await act(async () => { [...container.querySelectorAll("button")].find((button) => button.textContent?.includes("Kiểm tra trạng thái"))!.click(); });
  await waitFor(() => expect(container.textContent).toContain(syncResult.message));
  expect(container.textContent).not.toContain("payOS chưa ghi nhận giao dịch");
});

it("khách chọn tiền mặt chỉ nhận hướng dẫn, không tự xác nhận đã thanh toán", async () => {
  await render();
  await waitFor(() => expect(container.textContent).toContain("Phương thức thanh toán"));
  const calls = http.post.mock.calls.length;
  await act(async () => { [...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find((input) => input.parentElement?.textContent?.includes("Tiền mặt"))!.click(); });
  expect(container.textContent).toContain("nhận phiếu thu");
  expect(container.textContent).toContain("chưa làm thay đổi trạng thái thanh toán");
  expect(http.post.mock.calls.length).toBe(calls);
});

it("đủ cọc mới có nút tạo khoản thanh toán phần còn lại", async () => {
  contract.status = "DEPOSITED"; contract.totalAmount = 200; contract.depositAmount = 100; contract.paidAmount = 100; contract.remainingAmount = 100; contract.payments[0].status = "SUCCESS"; contract.payments[0].receivedAmount = 100;
  await render();
  await waitFor(() => expect(container.textContent).toContain("Thanh toán số tiền còn lại"));
  await act(async () => { [...container.querySelectorAll("button")].find((b) => b.textContent === "Thanh toán số tiền còn lại")!.click(); });
  expect(http.post).toHaveBeenCalledWith("/contracts/contract-1/payments", { type: "REMAINING" });
});
it("cấu hình không dùng payOS không hiện lại tài khoản cũ từ metadata đã sao chép", async () => {
  contract.payments[0].metadata = { payos: { accountNumber: "old-virtual-account", accountName: "OLD", checkoutUrl: "https://pay.example.test/old", qrCode: "old-qr" } };
  http.get.mockImplementation(async (path: string) => ({ data: { data: path === "/config/public" ? { payment: {}, integrations: { payos: false } } : structuredClone(contract) } }));
  await render(); await waitFor(() => expect(container.textContent).toContain("Phương thức thanh toán"));
  expect(container.textContent).not.toContain("old-virtual-account"); expect(container.querySelector('a[href="https://pay.example.test/old"]')).toBeNull(); expect(http.post).not.toHaveBeenCalled();
});

it("đơn được khôi phục không có QR vẫn mở được trang payOS và đối soát", async () => {
  http.post.mockResolvedValue({ data: { data: { checkoutUrl: "https://pay.payos.vn/web/verified-link-1", orderCode: 1, paymentLinkId: "verified-link-1", amount: 100, description: "GWTEST123", status: "PENDING", recovered: true } } });
  await render();
  await waitFor(() => expect(container.querySelector('a[href="https://pay.payos.vn/web/verified-link-1"]')).not.toBeNull());
  expect(container.textContent).toContain("đơn thanh toán hiện có");
  expect(container.textContent).not.toContain("Chưa có cấu hình tài khoản");
  expect(container.textContent).not.toContain("Thanh toán chuyển khoản hiện chưa sẵn sàng");
  expect(container.textContent).not.toContain("Casso");
  expect([...container.querySelectorAll("button")].find(b => b.textContent?.includes("Kiểm tra trạng thái"))?.disabled).toBe(false);
});

it("đơn khôi phục PAID hướng dẫn đối soát và không yêu cầu chuyển thêm", async () => {
  http.post.mockResolvedValue({ data: { data: { checkoutUrl: "https://pay.payos.vn/web/verified-link-1", orderCode: 1, paymentLinkId: "verified-link-1", amount: 100, description: "GWTEST123", status: "PAID", recovered: true } } });
  await render();
  await waitFor(() => expect(container.textContent).toContain("không chuyển thêm tiền"));
  expect(contract.payments[0].receivedAmount).toBe(0);
});
