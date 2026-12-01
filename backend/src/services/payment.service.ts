import { sendPaymentSuccessEmail } from "./email.service.js";
import { ApiError } from "../utils/api-error.js";
import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { transferMatches, validTransferAmount } from "../domain/casso.js";

interface TransferInput { provider: "casso" | "payos" | "admin" | "cash"; reference: string; amount: unknown; payload: Prisma.InputJsonValue; paymentId?: string; description?: string; accountNumber?: string; actorId?: string; resolution?: { id: string; userId: string; reason: string } }
export const applyTransfer = async (input: TransferInput) => {
  for (let attempt = 0; ; attempt++) {
    try {
      const result = await prisma.$transaction(async (tx) => {
      const providerReference = `${input.provider}:${input.reference}`;
      const previous = await tx.bankTransaction.findUnique({ where: { providerReference } });
      if (input.resolution && (!previous || previous.id !== input.resolution.id || !previous.requiresReview || previous.paymentId)) throw new ApiError(409, "Chỉ được đối soát chứng từ chưa xác định khoản thanh toán và chưa xử lý.");
      if (previous && !input.resolution) {
        if (input.paymentId && previous.paymentId !== input.paymentId) throw new ApiError(409, "Mã giao dịch đã thuộc khoản thanh toán khác.");
        if (validTransferAmount(input.amount) && previous.amount && Number(previous.amount) !== input.amount) throw new ApiError(409, "Mã giao dịch trùng nhưng số tiền khác nhau.");
        return { transaction: previous, duplicate: true, credited: false };
      }
      // Chứng từ cũ đã được xử lý trước khi bổ sung sổ giao dịch.
      const oldEvent = await tx.cassoWebhookEvent.findUnique({ where: { externalEventId: input.provider === "casso" ? input.reference : providerReference } });
      let reason: string | undefined;
      if (!validTransferAmount(input.amount)) reason = "Số tiền không hợp lệ; cần đối soát thủ công.";
      if (input.provider === "casso" && (!env.CASSO_ACCOUNT_NUMBER || input.accountNumber !== env.CASSO_ACCOUNT_NUMBER)) reason = "Tài khoản nhận không khớp cấu hình.";
      let payment = input.paymentId ? await tx.contractPayment.findUnique({ where: { id: input.paymentId }, include: { contract: { include: { signature: true } } } }) : null;
      if (!input.paymentId && input.description) {
        const candidates = await tx.contractPayment.findMany({ where: { type: { in: ["DEPOSIT", "REMAINING"] }, status: { in: ["PENDING", "PARTIAL", "SUCCESS", "OVERPAID"] } }, include: { contract: { include: { signature: true } } } });
        const matches = candidates.filter((item) => transferMatches(input.description!, item.transferContent) || transferMatches(input.description!, item.transactionCode));
        if (matches.length === 1) payment = matches[0]!;
        else reason = matches.length ? "Nội dung khớp nhiều khoản thanh toán." : "Không xác định được khoản thanh toán.";
      }
      if (!payment) reason ??= "Không tìm thấy khoản thanh toán.";
      if (input.provider === "cash") {
        if (!input.actorId || !input.paymentId || !validTransferAmount(input.amount)) throw new ApiError(422, "Phiếu thu tiền mặt cần người thu, khoản thanh toán và số tiền hợp lệ.");
        if (!payment) throw new ApiError(404, "Không tìm thấy khoản thanh toán.");
        if (!payment.contract.signature || ["CANCELLED", "REJECTED"].includes(payment.contract.status) || ["FAILED", "REFUNDED"].includes(payment.status) || payment.type === "REFUND") throw new ApiError(409, "Hợp đồng chưa ký hoặc khoản thanh toán không còn nhận tiền mặt.");
        const maximum = Math.min(Number(payment.expectedAmount) - Number(payment.receivedAmount), Number(payment.contract.remainingAmount ?? payment.contract.totalAmount));
        if ((input.amount as number) > maximum) throw new ApiError(409, "Số tiền mặt vượt số còn phải thu. Vui lòng kiểm tra lại phiếu thu.");
      }
      if (payment && (["CANCELLED", "REJECTED"].includes(payment.contract.status) || (payment.contract.status === "COMPLETED" && input.provider !== "cash") || ["FAILED", "REFUNDED"].includes(payment.status))) reason = "Hợp đồng hoặc khoản thanh toán không còn nhận tiền tự động.";
      if (payment?.type === "REFUND") reason = "Không ghi nhận tiền vào bằng khoản hoàn tiền.";
      if (payment?.type === "DEPOSIT" && !payment.contract.signature) reason = "Hợp đồng chưa ký điện tử.";
      if (payment && input.provider === "casso" && payment.metadata && typeof payment.metadata === "object" && !Array.isArray(payment.metadata) && payment.metadata.payos) reason = "Khoản này đã mở payOS; cần kiểm tra trùng giao dịch giữa hai kênh.";
      const imported = Boolean(oldEvent?.processed || (payment?.externalReference && [input.reference, providerReference].includes(payment.externalReference)));
      if (payment && Number(payment.receivedAmount) > 0 && !imported && !await tx.bankTransaction.count({ where: { paymentId: payment.id, requiresReview: false } })) reason = "Khoản đã có tiền từ hệ thống cũ; cần kiểm tra số dư trước khi cộng thêm.";
      if (input.provider === "cash" && (reason || imported)) throw new ApiError(409, reason || "Phiếu thu cần kiểm tra lịch sử trước khi nhận thêm tiền.");
      if (input.resolution && (reason || imported)) throw new ApiError(409, reason || "Chứng từ cũ đã được xử lý; cần kiểm tra lịch sử.");
      const transaction = input.resolution && previous ? await tx.bankTransaction.update({ where: { id: previous.id }, data: { paymentId: payment!.id, requiresReview: false, reviewReason: `Đã đối soát: ${input.resolution.reason}` } }) : await tx.bankTransaction.create({ data: { providerReference, provider: input.provider, amount: validTransferAmount(input.amount) ? input.amount : null, paymentId: payment?.id, requiresReview: Boolean(reason), reviewReason: reason, payload: input.payload } });
      if (reason || !payment || imported) return { transaction, duplicate: imported, credited: false };
      const receivedAmount = new Prisma.Decimal(payment.receivedAmount).plus(input.amount as number);
      const comparison = receivedAmount.comparedTo(payment.expectedAmount);
      const status = comparison === 0 ? "SUCCESS" : comparison < 0 ? "PARTIAL" : "OVERPAID";
      await tx.contractPayment.update({ where: { id: payment.id }, data: { receivedAmount, status, paidAt: new Date() } });
      const aggregate = await tx.contractPayment.aggregate({ where: { contractId: payment.contractId, type: { not: "REFUND" }, status: { in: ["SUCCESS", "PARTIAL", "OVERPAID"] } }, _sum: { receivedAmount: true } });
      const paidAmount = new Prisma.Decimal(aggregate._sum.receivedAmount ?? 0);
      const remaining = new Prisma.Decimal(payment.contract.totalAmount).plus(payment.contract.damageAmount ?? 0).minus(paidAmount);
      await tx.weddingContract.update({ where: { id: payment.contractId }, data: { paidAmount, remainingAmount: remaining.isNegative() ? 0 : remaining, status: payment.contract.status === "PENDING_DEPOSIT" && paidAmount.greaterThanOrEqualTo(payment.contract.depositAmount) && payment.contract.signature ? "DEPOSITED" : payment.contract.status } });
      if (status === "OVERPAID") {
        transaction.requiresReview = true;
        transaction.reviewReason = "Khách chuyển dư tiền; Admin cần đối soát phần dư.";
        await tx.bankTransaction.update({ where: { id: transaction.id }, data: { requiresReview: true, reviewReason: transaction.reviewReason } });
      }
      await tx.notification.create({ data: { userId: payment.contract.customerId, title: "Cập nhật thanh toán", message: `Đã ghi nhận ${Number(input.amount).toLocaleString("vi-VN")} VNĐ. ${status === "PARTIAL" ? "Khoản thanh toán chưa đủ." : status === "OVERPAID" ? "Khoản thanh toán có tiền dư cần đối soát." : "Khoản thanh toán đã đủ."}`, type: "PAYMENT", link: `/customer/contracts/${payment.contractId}` } });
      await tx.auditLog.create({ data: { userId: input.actorId ?? input.resolution?.userId, action: input.provider === "cash" ? "RECEIVE_CASH_PAYMENT" : input.resolution ? "MANUAL_RECONCILE_TRANSACTION" : "RECONCILE_PAYMENT", entityType: "ContractPayment", entityId: payment.id, newData: { providerReference, amount: input.amount as number, status, reason: input.resolution?.reason ?? null } } });
      const customer = await tx.user.findUniqueOrThrow({ where: { id: payment.contract.customerId }, select: { email: true, fullName: true } });
      await sendPaymentSuccessEmail({ contractId: payment.contractId, receiptReference: providerReference, remainingAmount: `${Math.max(0, Number(remaining)).toLocaleString("vi-VN")} VNĐ`, to: customer.email, customerName: customer.fullName, contractCode: payment.contract.contractCode, amount: `${Number(input.amount).toLocaleString("vi-VN")} VNĐ`, status }, tx);
      return { transaction, duplicate: false, credited: true };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      return result;
    }
    catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2034"].includes(error.code) && attempt < 2) continue;
      throw error;
    }
  }
};
export const quarantineReference = (payload: unknown) => `invalid-${createHash("sha256").update(JSON.stringify(payload)).digest("hex")}`;
