import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/api-error.js";
import { createCode } from "../utils/codes.js";

export const settleContract = async (contractId: string, reviewerId: string, note: string) => prisma.$transaction(async (tx) => {
  const contract = await tx.weddingContract.findUnique({ where: { id: contractId }, include: { signature: true, damageReports: true, assignments: true } });
  if (!contract) throw new ApiError(404, "Không tìm thấy hợp đồng.");
  // Trả biên bản cũ, không cộng phí hay tạo yêu cầu thu lần hai khi gửi lại.
  if (contract.handedOverAt) return contract;
  if (contract.status !== "IN_PROGRESS" || !contract.signature) throw new ApiError(409, "Chỉ chốt bàn giao hợp đồng đã ký và đang thực hiện.");
  if (contract.eventDate > new Date()) throw new ApiError(409, "Chưa đến thời gian tổ chức, không thể chốt bàn giao.");
  if (!contract.assignments.some(a => a.status === "COMPLETED")) throw new ApiError(409, "Cần có ít nhất một ca được nghiệm thu hoàn tất trước khi chốt bàn giao.");
  if (contract.assignments.some((a) => !["COMPLETED", "CANCELLED"].includes(a.status))) throw new ApiError(409, "Cần hoàn tất nghiệm thu các ca làm việc trước khi bàn giao.");
  if (contract.damageReports.some((d) => ["PENDING", "REVIEWING"].includes(d.status))) throw new ApiError(409, "Cần duyệt hoặc từ chối tất cả báo cáo hư hại trước khi chốt.");
  const approved = contract.damageReports.filter((d) => ["APPROVED", "RESOLVED"].includes(d.status));
  if (approved.some((d) => d.approvedCost === null || !Number.isSafeInteger(Number(d.approvedCost)) || Number(d.approvedCost) < 0)) throw new ApiError(422, "Mỗi báo cáo hư hại được duyệt phải có tổng chi phí bồi thường nguyên đồng, kể cả 0 đồng.");
  const damageAmount = approved.reduce((sum, d) => sum.plus(d.approvedCost!), new Prisma.Decimal(0));
  const payableTotal = new Prisma.Decimal(contract.totalAmount).plus(damageAmount);
  if (payableTotal.greaterThan(999999999999)) throw new ApiError(422, "Tổng quyết toán vượt giới hạn lưu trữ, cần kiểm tra lại chi phí hư hại.");
  const outstanding = Prisma.Decimal.max(0, payableTotal.minus(contract.paidAmount));
  const handedOverAt = new Date();
  const snapshot = { reviewerId, note, handedOverAt: handedOverAt.toISOString(), serviceAmount: String(contract.totalAmount), damageAmount: String(damageAmount), payableTotal: String(payableTotal), paidAtHandover: String(contract.paidAmount), remainingAtHandover: String(outstanding), reports: contract.damageReports.map((d) => ({ id: d.id, description: d.description, status: d.status, approvedCost: d.approvedCost === null ? null : String(d.approvedCost) })) };
  // Đóng yêu cầu cũ để QR/số tiền cũ không bị dùng làm quyết toán mới.
  const pending = await tx.contractPayment.findMany({ where: { contractId, type: "REMAINING", status: { in: ["PENDING", "PARTIAL"] } } });
  for (const payment of pending) await tx.contractPayment.update({ where: { id: payment.id }, data: Number(payment.receivedAmount) > 0 ? { expectedAmount: payment.receivedAmount, status: "SUCCESS" } : { status: "FAILED" } });
  if (outstanding.greaterThan(0)) await tx.contractPayment.create({ data: { contractId, type: "REMAINING", expectedAmount: outstanding, transactionCode: createCode("PAY"), transferContent: createCode("GW").replaceAll("-", ""), metadata: { purpose: "FINAL_SETTLEMENT" } } });
  const result = await tx.weddingContract.update({ where: { id: contractId }, data: { damageAmount, remainingAmount: outstanding, handedOverAt, settlement: snapshot } });
  await tx.auditLog.create({ data: { userId: reviewerId, action: "HANDOVER_AND_SETTLE_CONTRACT", entityType: "WeddingContract", entityId: contractId, newData: snapshot } });
  await tx.notification.create({ data: { userId: contract.customerId, title: "Đã chốt bàn giao và quyết toán", message: `Hợp đồng ${contract.contractCode}: chi phí hư hại ${damageAmount.toNumber().toLocaleString("vi-VN")} đ; còn thanh toán ${outstanding.toNumber().toLocaleString("vi-VN")} đ.`, type: "PAYMENT", link: `/customer/contracts/${contractId}/payment` } });
  return result;
}, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
