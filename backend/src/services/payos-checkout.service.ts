import type { CreatePaymentLinkRequest, CreatePaymentLinkResponse } from "@payos/node";
import { getPayOS } from "../config/payos.js";
import { ApiError } from "../utils/api-error.js";

export type PayosCheckout = Pick<CreatePaymentLinkResponse, "orderCode" | "paymentLinkId" | "checkoutUrl" | "amount" | "description" | "status"> &
  Partial<Pick<CreatePaymentLinkResponse, "bin" | "accountNumber" | "accountName" | "qrCode" | "expiredAt">> & { recovered?: boolean };

const providerCode = (error: unknown) => {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  return /^[A-Za-z0-9_-]{1,30}$/.test(code) ? code : "UNKNOWN";
};

export const createOrRecoverPayosCheckout = async (request: CreatePaymentLinkRequest, expectedAmount: number): Promise<PayosCheckout> => {
  try {
    return await getPayOS().paymentRequests.create(request);
  } catch (error) {
    const code = providerCode(error);
    // Không ghi message/payload của SDK vì có thể chứa thông tin người mua.
    console.warn("Khong the tao lien ket payOS", { code, errorType: error instanceof Error ? error.name : "Unknown" });
    const canRecover = ["231", "423"].includes(code) || (error instanceof Error && ["ConnectionError", "ConnectionTimeoutError"].includes(error.name));
    if (canRecover) {
      try {
        // Chỉ đọc đúng mã đơn tất định, không tạo mã mới và không xác nhận đã thu tiền.
        const existing = await getPayOS().paymentRequests.get(request.orderCode, { timeout: 5000, maxRetries: 0 });
        if (existing.orderCode !== request.orderCode || typeof existing.id !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(existing.id) ||
          ![request.amount, expectedAmount].includes(existing.amount) || !Number.isSafeInteger(existing.amountRemaining) || existing.amountRemaining < 0) {
          throw new ApiError(502, "Thông tin đơn payOS chưa khớp khoản thanh toán. Vui lòng liên hệ Green Wedding để kiểm tra.");
        }
        if (["CANCELLED", "EXPIRED", "FAILED"].includes(existing.status)) {
          throw new ApiError(409, "Đơn payOS đã hủy, hết hạn hoặc không thể tiếp tục. Vui lòng liên hệ Green Wedding để xử lý khoản thanh toán.");
        }
        if (!["PENDING", "PROCESSING", "UNDERPAID", "PAID"].includes(existing.status) || existing.amountRemaining > request.amount) {
          throw new ApiError(409, "Số tiền còn lại trên payOS chưa khớp công nợ. Vui lòng kiểm tra trạng thái hoặc liên hệ Green Wedding trước khi chuyển tiền.");
        }
        // API đọc đơn không trả QR/tài khoản. Dùng trang payOS chính thức của đơn đã xác thực.
        return {
          orderCode: existing.orderCode, paymentLinkId: existing.id,
          checkoutUrl: `https://pay.payos.vn/web/${encodeURIComponent(existing.id)}`,
          amount: existing.amount, description: request.description, status: existing.status, recovered: true,
        };
      } catch (recoveryError) {
        if (recoveryError instanceof ApiError) throw recoveryError;
        console.warn("Khong the khoi phuc lien ket payOS", { code: providerCode(recoveryError) });
      }
    }
    if (code === "423") throw new ApiError(503, "payOS chưa tạo được mã VietQR Pro cho khoản thanh toán này. Vui lòng thử lại sau hoặc liên hệ Green Wedding; bạn cũng có thể chọn thanh toán tiền mặt trực tiếp.");
    if (code === "231") throw new ApiError(503, "Đơn thanh toán đã tồn tại trên payOS nhưng chưa lấy lại được liên kết. Vui lòng thử lại sau hoặc liên hệ Green Wedding.");
    throw new ApiError(502, "Chưa thể mở thanh toán payOS. Vui lòng thử lại sau hoặc chọn thanh toán tiền mặt trực tiếp.");
  }
};
