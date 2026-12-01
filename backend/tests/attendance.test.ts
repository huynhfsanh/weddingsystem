import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { vietnamDateKey, vietnamDayRange } from "../src/domain/vietnam-time.js";
import { assertAttendanceDate } from "../src/domain/attendance.js";
const db = vi.hoisted(() => ({ staffAssignment: { findUnique: vi.fn() }, attendance: { create: vi.fn(), updateMany: vi.fn(), findUniqueOrThrow: vi.fn() }, auditLog: { create: vi.fn() }, notification: { create: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { $transaction: (fn: (tx: typeof db) => unknown) => fn(db) } }));
import { recordAttendance } from "../src/services/attendance.service.js";
const pending = { id: "attendance-1", status: "PENDING" };
beforeEach(() => {
  vi.resetAllMocks(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-07T03:00:00Z"));
  db.staffAssignment.findUnique.mockResolvedValue({ id: "shift-1", staffId: "staff-1", title: "Lắp đặt", startTime: new Date("2026-11-07T01:00:00Z"), status: "SCHEDULED", attendance: null, contract: { status: "APPROVED" } });
  db.attendance.create.mockImplementation(async ({ data }) => ({ id: "attendance-1", ...data }));
});
afterEach(() => vi.useRealTimers());
describe("Ngày chấm công Việt Nam", () => {
  it("đổi ngày lúc 17:00 UTC và giữ ngày nhuận", () => {
    expect(vietnamDateKey(new Date("2028-02-28T17:00:00Z"))).toBe("2028-02-29");
    expect(vietnamDayRange(new Date("2026-11-06T18:00:00Z")).start.toISOString()).toBe("2026-11-06T17:00:00.000Z");
  });
  it("Staff chỉ gửi đúng ngày; Admin duyệt quá khứ nhưng không duyệt tương lai", () => {
    const now = new Date();
    expect(() => assertAttendanceDate(new Date("2026-11-06T01:00:00Z"), now, true)).toThrow();
    expect(() => assertAttendanceDate(new Date("2026-11-06T01:00:00Z"), now, false)).not.toThrow();
    expect(() => assertAttendanceDate(new Date("2026-11-08T01:00:00Z"), now, false)).toThrow();
  });
});
describe("Luồng chấm công", () => {
  it("gửi PENDING không cần ảnh, check-out hoặc đủ 8 giờ", async () => {
    const result = await recordAttendance("shift-1", "staff-1");
    expect(result.status).toBe("PENDING"); expect(result.reviewerId).toBeNull();
    expect(db.auditLog.create).toHaveBeenCalledOnce();
  });
  it("chặn chấm công của người khác", async () => {
    await expect(recordAttendance("shift-1", "staff-2")).rejects.toMatchObject({ statusCode: 403 });
    expect(db.attendance.create).not.toHaveBeenCalled();
  });
  it("chặn gửi lại yêu cầu cùng ca", async () => {
    const assignment = await db.staffAssignment.findUnique(); assignment.attendance = pending;
    await expect(recordAttendance("shift-1", "staff-1")).rejects.toMatchObject({ statusCode: 409 });
  });
  it("Admin xác nhận trực tiếp và lưu người/thời gian duyệt", async () => {
    const result = await recordAttendance("shift-1", "admin-1", "APPROVED");
    expect(result).toMatchObject({ status: "APPROVED", reviewerId: "admin-1", reviewedAt: new Date() });
  });
  it("từ chối bắt buộc lý do và yêu cầu đang chờ", async () => {
    const assignment = await db.staffAssignment.findUnique(); assignment.attendance = pending;
    await expect(recordAttendance("shift-1", "admin-1", "REJECTED", "  ")).rejects.toMatchObject({ statusCode: 422 });
    db.attendance.updateMany.mockResolvedValue({ count: 1 });
    db.attendance.findUniqueOrThrow.mockResolvedValue({ ...pending, status: "REJECTED", rejectionReason: "Vắng mặt" });
    await recordAttendance("shift-1", "admin-1", "REJECTED", "Vắng mặt");
    expect(db.attendance.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ rejectionReason: "Vắng mặt" }) }));
  });
  it("không ghi đè bản đã duyệt", async () => {
    const assignment = await db.staffAssignment.findUnique(); assignment.attendance = { ...pending, status: "APPROVED" };
    await expect(recordAttendance("shift-1", "admin-1", "REJECTED", "Sai")).rejects.toMatchObject({ statusCode: 409 });
  });
  it("chặn duyệt đồng thời khi trạng thái đã đổi", async () => {
    const assignment = await db.staffAssignment.findUnique(); assignment.attendance = pending;
    db.attendance.updateMany.mockResolvedValue({ count: 0 });
    await expect(recordAttendance("shift-1", "admin-1", "APPROVED")).rejects.toMatchObject({ statusCode: 409 });
    expect(db.auditLog.create).not.toHaveBeenCalled();
  });
  it("không chấm công ca đã hủy", async () => {
    const assignment = await db.staffAssignment.findUnique(); assignment.status = "CANCELLED";
    await expect(recordAttendance("shift-1", "staff-1")).rejects.toMatchObject({ statusCode: 409 });
  });
});
