import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { getPayOS, payosEnabled } from "../config/payos.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { createCode } from "../utils/codes.js";
import { writeAuditLog } from "../services/audit.service.js";
import { applyTransfer, quarantineReference } from "../services/payment.service.js";
import { verifyCasso } from "../domain/casso.js";
import { createOrRecoverPayosCheckout } from "../services/payos-checkout.service.js";

const router = Router();

const jsonObject = (value: Prisma.JsonValue | null): Prisma.JsonObject => (
  value && typeof value === "object" && !Array.isArray(value) ? value : {}
);

const payosOrderCode = (transactionCode: string) => Number.parseInt(
  createHash("sha256").update(transactionCode).digest("hex").slice(0, 12),
  16,
);

const frontendUrl = (requestOrigin?: string) => {
  const configured = env.CLIENT_URL.split(",").map((value) => value.trim());
  const localOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})(?::\d+)?$/;
  if (requestOrigin && (configured.includes(requestOrigin) || (env.NODE_ENV === "development" && localOrigin.test(requestOrigin)))) {
    return requestOrigin.replace(/\/$/, "");
  }
  return configured[0]!.replace(/\/$/, "");
};

const reconcilePayment = async (paymentId: string, amount: number, reference: string, payload: unknown, provider: "payos" | "admin" = "payos") => {
  const result = await applyTransfer({ provider, reference: reference.replace(/^payos:/, ""), paymentId, amount, payload: payload as Prisma.InputJsonValue });
  if (result.transaction.requiresReview && !result.credited) throw new ApiError(409, result.transaction.reviewReason || "Giao dịch cần đối soát.");
  return prisma.contractPayment.findUniqueOrThrow({ where: { id: paymentId } });
};

router.post("/casso/webhook", asyncHandler(async (req, res) => {
  if (!verifyCasso(req.body, env.CASSO_WEBHOOK_VERSION, env.CASSO_WEBHOOK_SECRET, req.header("secure-token"), req.header("x-casso-signature"))) throw new ApiError(401, "Xác thực webhook Casso thất bại.");
  const shape = z.record(z.string(), z.unknown());
  const body = (env.CASSO_WEBHOOK_VERSION === "legacy" ? z.object({ error: z.literal(0), data: z.array(shape).min(1).max(100) }) : z.object({ error: z.literal(0), data: shape })).parse(req.body);
  const transactions = Array.isArray(body.data) ? body.data : [body.data];
  const results = [];
  for (const item of transactions) {
    const id = (typeof item.id === "number" && Number.isSafeInteger(item.id) && item.id >= 0) || (typeof item.id === "string" && /^\d{1,30}$/.test(item.id)) ? String(item.id) : undefined;
    const result = await applyTransfer({ provider: "casso", reference: id || quarantineReference(item), amount: item.amount, description: id && typeof item.description === "string" ? item.description : undefined, accountNumber: String(item.accountNumber ?? item.bank_sub_acc_id ?? item.subAccId ?? ""), payload: item as Prisma.InputJsonValue });
    results.push({ id: result.transaction.id, duplicate: result.duplicate, requiresReview: result.transaction.requiresReview });
  }
  res.json({ success: true, data: results });
}));

router.post("/payos/webhook", asyncHandler(async (req, res) => {
  if (!payosEnabled) throw new ApiError(503, "payOS chua duoc cau hinh");

  let webhookData;
  try {
    webhookData = await getPayOS().webhooks.verify(req.body);
  } catch {
    throw new ApiError(401, "Chu ky webhook payOS khong hop le");
  }

  const externalEventId = `payos:${webhookData.reference}`;
  const event = await prisma.cassoWebhookEvent.upsert({
    where: { externalEventId },
    update: {},
    create: {
      externalEventId,
      payload: webhookData as Prisma.InputJsonValue,
      signatureValid: true,
    },
  });
  if (event.processed) {
    res.json({ success: true, data: null, message: "Webhook da duoc xu ly" });
    return;
  }

  if (req.body?.success !== true || webhookData.code !== "00") {
    await prisma.cassoWebhookEvent.update({
      where: { id: event.id },
      data: { processed: true, processedAt: new Date(), errorMessage: "payOS khong bao giao dich thanh cong" },
    });
    res.json({ success: true, data: null, message: "Da xac nhan webhook payOS" });
    return;
  }

  const candidates = await prisma.contractPayment.findMany({
    where: { status: { in: ["PENDING", "PARTIAL", "SUCCESS", "OVERPAID"] } },
  });
  const payment = candidates.find((candidate) => payosOrderCode(candidate.transactionCode) === webhookData.orderCode);
  if (!payment) {
    await prisma.cassoWebhookEvent.update({
      where: { id: event.id },
      data: {
        processed: true,
        processedAt: new Date(),
        errorMessage: "Khong tim thay thanh toan payOS phu hop",
      },
    });
    // payOS sends a signed sample while registering the webhook. A valid
    // signature must receive 2xx even when the sample is not a local order.
    res.json({ success: true, data: null, message: "Da xac nhan webhook payOS" });
    return;
  }

  await applyTransfer({ provider: "payos", reference: webhookData.reference, paymentId: payment.id, amount: webhookData.amount, payload: webhookData as Prisma.InputJsonValue });
  const data = await prisma.contractPayment.findUniqueOrThrow({ where: { id: payment.id } });
  await prisma.cassoWebhookEvent.update({
    where: { id: event.id },
    data: { processed: true, processedAt: new Date(), errorMessage: null },
  });
  res.json({ success: true, data });
}));

router.use(authenticate);
router.get("/", authorize("ADMIN"), asyncHandler(async (_req, res) => {
  const data = await prisma.contractPayment.findMany({ include: { contract: { include: { customer: { select: { fullName: true, email: true } } } } }, orderBy: { createdAt: "desc" } });
  res.json({ success: true, data });
}));
router.post("/transactions/:transactionId/reconcile", authorize("ADMIN"), asyncHandler(async (req, res) => {
  const input = z.object({ paymentId: z.string().min(1), reason: z.string().trim().min(5).max(500) }).parse(req.body);
  const transaction = await prisma.bankTransaction.findUnique({ where: { id: req.params.transactionId! } });
  if (!transaction) throw new ApiError(404, "Không tìm thấy giao dịch.");
  if (!["casso", "payos", "admin"].includes(transaction.provider) || transaction.amount === null) throw new ApiError(409, "Chứng từ không đủ dữ liệu để tự động đối soát.");
  const payload = jsonObject(transaction.payload);
  const result = await applyTransfer({ provider: transaction.provider as "casso" | "payos" | "admin", reference: transaction.providerReference.slice(transaction.provider.length + 1), amount: Number(transaction.amount), paymentId: input.paymentId, accountNumber: String(payload.accountNumber ?? payload.bank_sub_acc_id ?? payload.subAccId ?? ""), payload: transaction.payload as Prisma.InputJsonValue, resolution: { id: transaction.id, userId: req.auth!.userId, reason: input.reason } });
  res.json({ success: true, data: result });
}));
router.get("/transactions", authorize("ADMIN"), asyncHandler(async (req, res) => {
  const review = z.enum(["true", "false"]).optional().parse(req.query.requiresReview);
  const data = await prisma.bankTransaction.findMany({ where: review ? { requiresReview: review === "true" } : {}, include: { payment: { select: { id: true, transactionCode: true, contract: { select: { contractCode: true } } } } }, orderBy: { createdAt: "desc" }, take: 500 });
  res.json({ success: true, data });
}));
router.get("/:id", asyncHandler(async (req, res) => {
  const data = await prisma.contractPayment.findUnique({ where: { id: req.params.id! }, include: { contract: true } });
  if (!data) throw new ApiError(404, "Khong tim thay thanh toan");
  if (req.auth!.role !== "ADMIN" && data.contract.customerId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen xem thanh toan nay");
  res.json({ success: true, data });
}));
router.post("/:id/payos-link", asyncHandler(async (req, res) => {
  if (!payosEnabled) throw new ApiError(503, "payOS chua duoc cau hinh");
  const payment = await prisma.contractPayment.findUnique({
    where: { id: req.params.id! },
    include: { contract: { include: { signature: true, customer: true } } },
  });
  if (!payment) throw new ApiError(404, "Khong tim thay thanh toan");
  if (req.auth!.role !== "ADMIN" && payment.contract.customerId !== req.auth!.userId) {
    throw new ApiError(403, "Khong co quyen thanh toan hop dong nay");
  }
  if (["CANCELLED", "REJECTED", "COMPLETED"].includes(payment.contract.status)) throw new ApiError(409, "Hợp đồng không còn cho phép mở thanh toán.");
  if (payment.type === "DEPOSIT" && !payment.contract.signature) {
    throw new ApiError(409, "Hop dong chua co chu ky dien tu cua khach hang");
  }
  if (!["PENDING", "PARTIAL"].includes(payment.status)) {
    throw new ApiError(409, "Khoan thanh toan nay khong con cho xu ly");
  }

  const metadata = jsonObject(payment.metadata);
  const existingPayos = metadata.payos;
  if (existingPayos && typeof existingPayos === "object" && !Array.isArray(existingPayos)) {
    const checkoutUrl = existingPayos.checkoutUrl;
    if (typeof checkoutUrl === "string") {
      res.json({ success: true, data: existingPayos });
      return;
    }
  }

  const amount = Math.round(Number(payment.expectedAmount) - Number(payment.receivedAmount));
  if (amount <= 0) throw new ApiError(409, "Khoan thanh toan da duoc thanh toan du");
  const clientUrl = frontendUrl(req.header("origin") ?? undefined);
  const returnBase = `${clientUrl}/customer/contracts/${payment.contractId}/payment`;
  const link = await createOrRecoverPayosCheckout({
      orderCode: payosOrderCode(payment.transactionCode),
      amount,
      description: payment.transferContent.slice(0, 25),
      returnUrl: `${returnBase}?payos=success`,
      cancelUrl: `${returnBase}?payos=cancelled`,
      buyerName: payment.contract.customer.fullName,
      buyerEmail: payment.contract.customer.email,
      buyerPhone: payment.contract.customer.phone ?? undefined,
      items: [{ name: payment.type === "DEPOSIT" ? "Dat coc tiec cuoi" : "Thanh toan hop dong", quantity: 1, price: amount }],
    }, Number(payment.expectedAmount));
  const payosMetadata = {
    ...(link.bin ? { bin: link.bin } : {}),
    orderCode: link.orderCode,
    paymentLinkId: link.paymentLinkId,
    checkoutUrl: link.checkoutUrl,
    ...(link.qrCode ? { qrCode: link.qrCode } : {}),
    ...(link.accountNumber ? { accountNumber: link.accountNumber } : {}),
    ...(link.accountName ? { accountName: link.accountName } : {}),
    amount: link.amount,
    description: link.description,
    status: link.status,
    expiredAt: link.expiredAt ?? null,
    ...(link.recovered ? { recovered: true } : {}),
  };
  await prisma.contractPayment.update({
    where: { id: payment.id },
    data: { metadata: { ...metadata, payos: payosMetadata } as Prisma.InputJsonValue },
  });
  res.json({ success: true, data: payosMetadata });
}));
router.post("/:id/payos-sync", asyncHandler(async (req, res) => {
  if (!payosEnabled) throw new ApiError(503, "payOS chua duoc cau hinh");
  const payment = await prisma.contractPayment.findUnique({
    where: { id: req.params.id! },
    include: { contract: { include: { signature: true } } },
  });
  if (!payment) throw new ApiError(404, "Khong tim thay thanh toan");
  if (req.auth!.role !== "ADMIN" && payment.contract.customerId !== req.auth!.userId) {
    throw new ApiError(403, "Khong co quyen thanh toan hop dong nay");
  }
  if (payment.type === "DEPOSIT" && !payment.contract.signature) {
    throw new ApiError(409, "Hop dong chua co chu ky dien tu cua khach hang");
  }
  if (["FAILED", "REFUNDED"].includes(payment.status)) throw new ApiError(409, "Khoản thanh toán không còn cho phép đồng bộ tự động.");
  const payosMetadata = jsonObject(payment.metadata).payos;
  if (!payosMetadata || typeof payosMetadata !== "object" || Array.isArray(payosMetadata)) {
    throw new ApiError(409, "Chua tao lien ket thanh toan payOS");
  }

  let detail;
  try { detail = await getPayOS().paymentRequests.get(payosOrderCode(payment.transactionCode)); }
  catch { throw new ApiError(502, "Không thể kết nối payOS để kiểm tra thanh toán. Vui lòng thử lại sau."); }
  if (!Number.isFinite(detail.amountPaid) || detail.amountPaid < 0 || !Array.isArray(detail.transactions)) throw new ApiError(502, "Dữ liệu giao dịch từ payOS không hợp lệ. Vui lòng thử lại sau.");
  if (detail.amountPaid <= 0) {
    res.json({ success: true, data: payment, synchronized: false, message: "payOS chua ghi nhan giao dich" });
    return;
  }
  const results = [];
  for (const transaction of detail.transactions) {
    results.push(await applyTransfer({ provider: "payos", reference: transaction.reference, paymentId: payment.id, amount: transaction.amount, payload: transaction as Prisma.InputJsonValue }));
  }
  const data = await prisma.contractPayment.findUniqueOrThrow({ where: { id: payment.id } });
  const requiresReview = results.some((result) => result.transaction.requiresReview);
  const synchronized = results.length > 0 && results.every((result) => result.credited || (result.duplicate && !result.transaction.requiresReview));
  res.json({ success: true, data, synchronized, requiresReview, message: requiresReview ? "Giao dịch đã được lưu và cần quản trị viên đối soát." : !synchronized ? "payOS chưa có chi tiết giao dịch để đối soát. Vui lòng kiểm tra lại sau." : undefined });
}));
router.post("/:id/confirm", authorize("ADMIN"), asyncHandler(async (req, res) => {
  const input = z.object({ receivedAmount: z.number().int().positive().max(999_999_999_999), reference: z.string().trim().min(2).max(150) }).parse(req.body);
  const data = await reconcilePayment(req.params.id!, input.receivedAmount, input.reference, { confirmedByAdmin: req.auth!.userId }, "admin");
  await writeAuditLog(req, "CONFIRM_PAYMENT", "ContractPayment", data.id, input);
  res.json({ success: true, data });
}));
router.post("/:id/cash", authorize("ADMIN"), asyncHandler(async (req, res) => {
  const input = z.object({ receivedAmount: z.number().int().positive().max(999_999_999_999), receiptNumber: z.string().trim().min(3).max(100), note: z.string().trim().min(3).max(500) }).parse(req.body);
  const result = await applyTransfer({ provider: "cash", reference: input.receiptNumber, paymentId: req.params.id!, amount: input.receivedAmount, actorId: req.auth!.userId, payload: { receiptNumber: input.receiptNumber, note: input.note, receivedBy: req.auth!.userId, receivedAt: new Date().toISOString(), paymentMethod: "CASH" } });
  if (result.transaction.requiresReview) throw new ApiError(409, result.transaction.reviewReason || "Phiếu thu cần kiểm tra.");
  res.json({ success: true, data: { payment: await prisma.contractPayment.findUniqueOrThrow({ where: { id: req.params.id! } }), receipt: result.transaction, duplicate: result.duplicate } });
}));

export const contractPaymentsRouter = Router({ mergeParams: true })
  .use(authenticate)
  .post("/", asyncHandler(async (req, res) => {
    const data = await prisma.$transaction(async (tx) => {
    const contract = await tx.weddingContract.findUnique({ where: { id: req.params.id! } });
    if (!contract) throw new ApiError(404, "Khong tim thay hop dong");
    if (req.auth!.role !== "ADMIN" && contract.customerId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen tao thanh toan");
    const input = z.object({ type: z.enum(["DEPOSIT", "REMAINING"]).default("REMAINING") }).parse(req.body);
    const settleCompleted = contract.status === "COMPLETED" && req.auth!.role === "ADMIN" && input.type === "REMAINING";
    if (["CANCELLED", "REJECTED"].includes(contract.status) || (contract.status === "COMPLETED" && !settleCompleted)) throw new ApiError(409, "Hợp đồng không còn cho phép tạo thanh toán.");
    if (input.type === "REMAINING" && !settleCompleted && Number(contract.paidAmount) < Number(contract.depositAmount)) throw new ApiError(409, "Vui lòng thanh toán đủ tiền cọc trước khi tạo khoản thanh toán còn lại.");
    const expectedAmount = input.type === "DEPOSIT" ? Math.max(0, Number(contract.depositAmount) - Number(contract.paidAmount)) : contract.remainingAmount;
    if (Number(expectedAmount) <= 0) throw new ApiError(409, "Hop dong khong con so tien can thanh toan");
    const existing = await tx.contractPayment.findFirst({ where: { contractId: contract.id, type: input.type, status: { in: ["PENDING", "PARTIAL"] } } });
    if (existing) throw new ApiError(409, "Da ton tai yeu cau thanh toan dang cho cho loai nay");
    return tx.contractPayment.create({
      data: { contractId: contract.id, transactionCode: createCode("PAY"), transferContent: createCode("GW").replaceAll("-", ""), type: input.type, expectedAmount },
    });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    res.status(201).json({ success: true, data });
  }))
  .get("/", asyncHandler(async (req, res) => {
    const contract = await prisma.weddingContract.findUnique({ where: { id: req.params.id! } });
    if (!contract) throw new ApiError(404, "Khong tim thay hop dong");
    if (req.auth!.role !== "ADMIN" && contract.customerId !== req.auth!.userId) throw new ApiError(403, "Khong co quyen xem thanh toan");
    const data = await prisma.contractPayment.findMany({ where: { contractId: contract.id }, orderBy: { createdAt: "desc" } });
    res.json({ success: true, data });
  }));

export { router as paymentsRouter };
