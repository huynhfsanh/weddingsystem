import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { assertAttendanceDate } from "../domain/attendance.js";

export const checkAssignment = async (id: string, staffId: string, mode: "check-in" | "check-out") => prisma.$transaction(async (tx) => {
  const item = await tx.staffAssignment.findUnique({ where: { id }, include: { photos: true, contract: { select: { status: true, handedOverAt: true } } } });
  if (!item) throw new ApiError(404, "Không tìm thấy ca làm việc.");
  if (item.staffId !== staffId) throw new ApiError(403, "Chỉ nhân viên được phân công mới được thực hiện thao tác này.");
  if (item.contract.handedOverAt || ["COMPLETED", "CANCELLED", "REJECTED"].includes(item.contract.status)) throw new ApiError(409, "Hợp đồng đã bàn giao hoặc đóng, không được check-in/out.");
  const checkIn = mode === "check-in";
  const from = checkIn ? "SCHEDULED" : "CHECKED_IN";
  const to = checkIn ? "CHECKED_IN" : "CHECKED_OUT";
  if (item.status !== from || (!checkIn && !item.actualCheckin)) throw new ApiError(409, checkIn ? "Ca không còn ở trạng thái chờ check-in." : "Cần check-in trước khi check-out.");
  if (checkIn) assertAttendanceDate(item.startTime, new Date(), true);
  if (!item.photos.some((photo) => photo.type === (checkIn ? "BEFORE_SETUP" : "AFTER_SETUP"))) throw new ApiError(422, checkIn ? "Cần tải ảnh trước thi công trước khi check-in." : "Cần tải ảnh sau bàn giao trước khi check-out.");
  const now = new Date();
  const changed = await tx.staffAssignment.updateMany({ where: { id, staffId, status: from, updatedAt: item.updatedAt, contract: { is: { handedOverAt: null, status: { notIn: ["COMPLETED", "CANCELLED", "REJECTED"] } } } }, data: checkIn ? { status: to, actualCheckin: now } : { status: to, actualCheckout: now } });
  if (changed.count !== 1) throw new ApiError(409, "Ca vừa được thay đổi hoặc đã được xử lý. Vui lòng tải lại.");
  await tx.auditLog.create({ data: { userId: staffId, action: checkIn ? "CHECK_IN" : "CHECK_OUT", entityType: "StaffAssignment", entityId: id, oldData: { status: from }, newData: { status: to } } });
}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
