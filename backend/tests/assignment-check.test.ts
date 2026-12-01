import { afterEach, beforeEach, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ staffAssignment: { findUnique: vi.fn(), updateMany: vi.fn() }, auditLog: { create: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { $transaction: (fn: (tx: typeof db) => unknown) => fn(db) } }));
import { checkAssignment } from "../src/services/assignment-check.service.js";
let assignment: any;
beforeEach(() => {
  vi.resetAllMocks(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-07T03:00:00Z"));
  assignment = { id: "shift-1", staffId: "staff-1", status: "SCHEDULED", startTime: new Date("2026-11-07T01:00:00Z"), updatedAt: new Date("2026-11-06T00:00:00Z"), actualCheckin: null, photos: [{ type: "BEFORE_SETUP" }, { type: "AFTER_SETUP" }], contract: { status: "APPROVED" } };
  db.staffAssignment.findUnique.mockImplementation(async () => assignment);
  db.staffAssignment.updateMany.mockImplementation(async ({ data }) => { Object.assign(assignment, data); return { count: 1 }; });
});
afterEach(() => vi.useRealTimers());
it("check-in đúng ca, đúng ngày và ghi audit", async () => {
  await checkAssignment("shift-1", "staff-1", "check-in"); expect(assignment.status).toBe("CHECKED_IN");
  expect(db.staffAssignment.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ staffId: "staff-1", status: "SCHEDULED", updatedAt: expect.any(Date) }) }));
  expect(db.auditLog.create).toHaveBeenCalledOnce();
});
it("không ghi đè khi Admin vừa hủy/đổi ca", async () => {
  db.staffAssignment.updateMany.mockResolvedValue({ count: 0 });
  await expect(checkAssignment("shift-1", "staff-1", "check-in")).rejects.toMatchObject({ statusCode: 409 }); expect(db.auditLog.create).not.toHaveBeenCalled();
});
it("không thực hiện thay nhân viên khác hoặc trên hợp đồng hủy", async () => {
  await expect(checkAssignment("shift-1", "other", "check-in")).rejects.toMatchObject({ statusCode: 403 });
  assignment.contract.status = "CANCELLED";
  await expect(checkAssignment("shift-1", "staff-1", "check-in")).rejects.toMatchObject({ statusCode: 409 }); expect(db.staffAssignment.updateMany).not.toHaveBeenCalled();
});
it("vẫn bắt ảnh trước thi công và chặn ca tương lai", async () => {
  assignment.photos = [];
  await expect(checkAssignment("shift-1", "staff-1", "check-in")).rejects.toMatchObject({ statusCode: 422 });
  assignment.startTime = new Date("2026-11-08T01:00:00Z");
  await expect(checkAssignment("shift-1", "staff-1", "check-in")).rejects.toMatchObject({ statusCode: 409 });
});
it("check-out cần check-in/ảnh bàn giao và không cho gửi lặp", async () => {
  await expect(checkAssignment("shift-1", "staff-1", "check-out")).rejects.toMatchObject({ statusCode: 409 });
  assignment.status = "CHECKED_IN"; assignment.actualCheckin = new Date(); assignment.photos = [];
  await expect(checkAssignment("shift-1", "staff-1", "check-out")).rejects.toMatchObject({ statusCode: 422 });
  assignment.photos = [{ type: "AFTER_SETUP" }];
  await checkAssignment("shift-1", "staff-1", "check-out"); expect(assignment.status).toBe("CHECKED_OUT");
  await expect(checkAssignment("shift-1", "staff-1", "check-out")).rejects.toMatchObject({ statusCode: 409 }); expect(db.auditLog.create).toHaveBeenCalledOnce();
});
