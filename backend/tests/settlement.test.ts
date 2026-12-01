import { beforeEach, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ contract: null as any, pending: [] as any[] }));
const db = vi.hoisted(() => ({ weddingContract: { findUnique: vi.fn(), update: vi.fn() }, contractPayment: { findMany: vi.fn(), update: vi.fn(), create: vi.fn() }, notification: { create: vi.fn() }, auditLog: { create: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { $transaction: (work: any) => work(db) } }));
import { settleContract } from "../src/services/settlement.service.js";
it.each([[[]], [[{ status: "CANCELLED" }]]])("không bàn giao khi chưa nghiệm thu ca nào", async (assignments) => {
  state.contract.assignments = assignments;
  await expect(settleContract("c1", "admin", "Bàn giao")).rejects.toMatchObject({ statusCode: 409 });
  expect(db.contractPayment.create).not.toHaveBeenCalled();
});
beforeEach(() => {
  vi.resetAllMocks(); state.pending = [];
  state.contract = { id: "c1", contractCode: "HD-1", customerId: "customer", status: "IN_PROGRESS", signature: {}, handedOverAt: null, eventDate: new Date("2020-01-01"), totalAmount: 20000000, paidAmount: 10000000, damageReports: [{ id: "d1", description: "Hỏng ghế", status: "APPROVED", approvedCost: 500000 }, { id: "d2", description: "Không phải lỗi khách", status: "REJECTED", approvedCost: 900000 }], assignments: [{ status: "COMPLETED" }] };
  db.weddingContract.findUnique.mockImplementation(async () => state.contract);
  db.weddingContract.update.mockImplementation(async ({ data }) => ({ ...state.contract, ...data }));
  db.contractPayment.findMany.mockImplementation(async () => state.pending);
});
it("quyết toán cộng đúng hư hại đã duyệt vào nợ, không sửa giá hợp đồng đã ký", async () => {
  const result = await settleContract("c1", "admin", "Đã bàn giao với khách");
  expect(Number(result.damageAmount)).toBe(500000); expect(Number(result.remainingAmount)).toBe(10500000);
  expect(result.totalAmount).toBe(20000000);
  expect(db.weddingContract.update.mock.calls[0]![0].data).not.toHaveProperty("totalAmount");
  expect(db.contractPayment.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ type: "REMAINING", expectedAmount: expect.anything() }) }));
  expect(Number(db.contractPayment.create.mock.calls[0]![0].data.expectedAmount)).toBe(10500000);
  expect(db.auditLog.create).toHaveBeenCalledOnce(); expect(db.notification.create).toHaveBeenCalledOnce();
});
it("không hư hại chỉ thu phần thiếu, trả đủ không tạo khoản 0đ", async () => {
  state.contract.damageReports = []; state.contract.paidAmount = 20000000;
  const result = await settleContract("c1", "admin", "Không có hư hại");
  expect(Number(result.remainingAmount)).toBe(0); expect(db.contractPayment.create).not.toHaveBeenCalled();
});
it("gửi lại bàn giao không cộng phí lần hai", async () => {
  state.contract.handedOverAt = new Date();
  await settleContract("c1", "admin", "Gửi lại thao tác");
  expect(db.weddingContract.update).not.toHaveBeenCalled(); expect(db.contractPayment.create).not.toHaveBeenCalled();
});
it.each(["PENDING", "REVIEWING"])("không chốt nếu báo cáo còn %s", async (status) => {
  state.contract.damageReports[0].status = status;
  await expect(settleContract("c1", "admin", "Đã kiểm tra")).rejects.toThrow(/duyệt hoặc từ chối/);
  expect(db.contractPayment.create).not.toHaveBeenCalled();
});
it("báo cáo duyệt thiếu tiền không mặc định thu 0đ", async () => {
  state.contract.damageReports[0].approvedCost = null;
  await expect(settleContract("c1", "admin", "Đã kiểm tra")).rejects.toThrow(/tổng chi phí/);
});
it("ca chưa nghiệm thu hoặc tiệc tương lai không thể chốt", async () => {
  state.contract.assignments[0].status = "CHECKED_OUT";
  await expect(settleContract("c1", "admin", "Đã kiểm tra")).rejects.toThrow(/nghiệm thu/);
  state.contract.assignments = []; state.contract.eventDate = new Date("2099-01-01");
  await expect(settleContract("c1", "admin", "Đã kiểm tra")).rejects.toThrow(/Chưa đến/);
});
it("đóng yêu cầu cũ, giữ tiền đã thu và tạo mã quyết toán mới", async () => {
  state.pending = [{ id: "old-empty", receivedAmount: 0 }, { id: "old-partial", receivedAmount: 2000000 }];
  state.contract.paidAmount = 12000000;
  await settleContract("c1", "admin", "Đã bàn giao");
  expect(db.contractPayment.update).toHaveBeenCalledWith({ where: { id: "old-empty" }, data: { status: "FAILED" } });
  expect(db.contractPayment.update).toHaveBeenCalledWith({ where: { id: "old-partial" }, data: { status: "SUCCESS", expectedAmount: 2000000 } });
  expect(Number(db.contractPayment.create.mock.calls[0]![0].data.expectedAmount)).toBe(8500000);
});
