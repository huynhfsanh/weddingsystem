import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { assertAttendanceDate } from "../domain/attendance.js";
import { vietnamCalendarDate } from "../domain/vietnam-time.js";

export const recordAttendance = async (assignmentId: string, userId: string, decision?: "APPROVED" | "REJECTED", reason?: string) => prisma.$transaction(async (tx) => {
  const assignment = await tx.staffAssignment.findUnique({ where: { id: assignmentId }, include: { attendance: true, contract: true } });
  if (!assignment) throw new ApiError(404, "Không tìm thấy ca làm việc.");
  if (!decision && assignment.staffId !== userId) throw new ApiError(403, "Bạn chỉ được chấm công cho ca của mình.");
  if (["CANCELLED", "REJECTED"].includes(assignment.status) || ["CANCELLED", "REJECTED"].includes(assignment.contract.status)) throw new ApiError(409, "Ca làm việc hoặc hợp đồng đã bị hủy/từ chối.");
  assertAttendanceDate(assignment.startTime, new Date(), !decision);
  const current = assignment.attendance;
  if (current && (!decision || current.status !== "PENDING")) throw new ApiError(409, "Bản ghi đã được gửi hoặc đã được duyệt; không được ghi đè.");
  if (decision === "REJECTED" && (!current || !reason?.trim())) throw new ApiError(422, "Chỉ từ chối yêu cầu đang chờ và phải nhập lý do.");
  const data = { status: decision ?? "PENDING" as const, reviewerId: decision ? userId : null, reviewedAt: decision ? new Date() : null, rejectionReason: decision === "REJECTED" ? reason!.trim() : null };
  let result;
  if (current) {
    const changed = await tx.attendance.updateMany({ where: { id: current.id, status: "PENDING" }, data });
    if (changed.count !== 1) throw new ApiError(409, "Yêu cầu đã được người khác xử lý.");
    result = await tx.attendance.findUniqueOrThrow({ where: { id: current.id } });
  } else {
    result = await tx.attendance.create({ data: { ...data, assignmentId, workDate: vietnamCalendarDate(assignment.startTime) } });
  }
  await tx.auditLog.create({ data: { userId, action: decision ? `ATTENDANCE_${decision}` : "ATTENDANCE_SUBMIT", entityType: "Attendance", entityId: result.id, oldData: current ? { status: current.status } : Prisma.JsonNull, newData: { status: result.status, assignmentId, reason: result.rejectionReason } } });
  if (decision) await tx.notification.create({ data: { userId: assignment.staffId, title: "Chấm công đã được xử lý", message: decision === "APPROVED" ? `Ca ${assignment.title} đã được xác nhận.` : `Ca ${assignment.title} bị từ chối: ${reason!.trim()}`, type: "ATTENDANCE", link: "/staff/attendance" } });
  return result;
}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
