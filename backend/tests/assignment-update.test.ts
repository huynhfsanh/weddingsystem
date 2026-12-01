import { beforeEach, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ staffAssignment: { findUnique: vi.fn(), update: vi.fn(), findMany: vi.fn(), create: vi.fn() }, notification: { create: vi.fn() }, user: { findFirst: vi.fn() }, staffRate: { findFirst: vi.fn() }, weddingContract: { findUnique: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { $transaction: (fn: (tx: typeof db) => unknown) => fn(db) } }));
vi.mock("../src/config/env.js", () => ({ env: { DEFAULT_ASSIGNMENT_BUFFER_MINUTES: 30 } }));
import { createAssignment, updateAssignment } from "../src/services/assignment.service.js";
beforeEach(() => { vi.resetAllMocks(); db.weddingContract.findUnique.mockResolvedValue({ status: "APPROVED", handedOverAt: null }); db.staffAssignment.findUnique.mockResolvedValue({ id: "shift-1", contractId: "c1", status: "SCHEDULED", attendance: null }); });
it("hủy ca vẫn thực hiện được nếu nhân viên hoặc loại công việc đã ngừng hoạt động", async () => {
  await updateAssignment("shift-1", { status: "CANCELLED" }); expect(db.staffAssignment.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: "CANCELLED" }) })); expect(db.user.findFirst).not.toHaveBeenCalled(); expect(db.staffRate.findFirst).not.toHaveBeenCalled();
});
it.each(["CANCELLED", "COMPLETED", "CHECKED_IN"])("không tự mở lại ca %s về SCHEDULED", async (status) => {
  db.staffAssignment.findUnique.mockResolvedValue({ id: "shift-1", status, attendance: null });
  await expect(updateAssignment("shift-1", { status: "SCHEDULED" })).rejects.toMatchObject({ statusCode: 409 }); expect(db.staffAssignment.update).not.toHaveBeenCalled();
});
it("ca đã có chấm công vẫn giữ cơ chế khóa thay lịch", async () => {
  db.staffAssignment.findUnique.mockResolvedValue({ id: "shift-1", status: "SCHEDULED", attendance: { status: "APPROVED" } });
  await expect(updateAssignment("shift-1", { startTime: new Date() })).rejects.toMatchObject({ statusCode: 409 });
});
it("đã bàn giao thì không sửa cả ghi chú/tên ca, kể cả còn IN_PROGRESS", async () => {
  db.weddingContract.findUnique.mockResolvedValue({ status: "IN_PROGRESS", handedOverAt: new Date() });
  await expect(updateAssignment("shift-1", { title: "Tên ca mới" })).rejects.toMatchObject({ statusCode: 409 });
  expect(db.staffAssignment.update).not.toHaveBeenCalled();
});
it.each(["DRAFT", "PENDING_DEPOSIT", "COMPLETED"])("không phân ca hợp đồng %s", async (status) => {
  db.user.findFirst.mockResolvedValue({ id: "staff" }); db.staffRate.findFirst.mockResolvedValue({ id: "rate" }); db.staffAssignment.findMany.mockResolvedValue([]);
  db.weddingContract.findUnique.mockResolvedValue({ status, handedOverAt: null });
  await expect(createAssignment({ contractId: "c1", staffId: "staff", staffRateId: "rate", title: "Thi công", startTime: new Date("2099-01-01"), endTime: new Date("2099-01-02") })).rejects.toMatchObject({ statusCode: 409 });
});
it("trạng thái cũ đã duyệt nhưng thiếu chữ ký vẫn bị chặn; đủ chữ ký/cọc mới phân công", async () => {
  db.user.findFirst.mockResolvedValue({ id: "staff" }); db.staffRate.findFirst.mockResolvedValue({ id: "rate" }); db.staffAssignment.findMany.mockResolvedValue([]);
  const input = { contractId: "c1", staffId: "staff", staffRateId: "rate", title: "Thi công", startTime: new Date("2099-01-01"), endTime: new Date("2099-01-02") };
  db.weddingContract.findUnique.mockResolvedValue({ status: "APPROVED", signature: null, paidAmount: 100, depositAmount: 100 });
  await expect(createAssignment(input)).rejects.toMatchObject({ statusCode: 409 });
  expect(db.staffAssignment.create).not.toHaveBeenCalled();
  db.weddingContract.findUnique.mockResolvedValue({ status: "APPROVED", signature: {}, paidAmount: 100, depositAmount: 100 });
  db.staffAssignment.create.mockResolvedValue({ id: "new-ca", ...input });
  expect((await createAssignment(input)).id).toBe("new-ca");
});
