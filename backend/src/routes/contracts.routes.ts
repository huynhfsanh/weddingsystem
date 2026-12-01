import { createContractSchema } from "../validators/contract-input.js";
import { Prisma } from "@prisma/client";
import path from "node:path";
import { Router } from "express";
import PDFDocument from "pdfkit";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { authenticate } from "../middlewares/auth.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { createContract } from "../services/contract.service.js";
import { writeAuditLog } from "../services/audit.service.js";
import { env } from "../config/env.js";
import { imageUpload } from "../middlewares/upload.js";
import { deleteStoredImage, loadStoredImage, storeImage } from "../services/storage.service.js";
import { phoneInput } from "../validators/phone-input.js";
import { contractArticles, contractDocumentHash } from "../services/contract-document.service.js";
import { sendContractSignedEmail } from "../services/email.service.js";
import { settleContract } from "../services/settlement.service.js";

const router = Router();
router.use(authenticate);

const contractInclude = {
  weddingPackage: true,
  menuCombo: true,
  menuItems: { orderBy: { sortOrder: "asc" as const } },
  signature: true,
  customer: { select: { id: true, fullName: true, email: true, phone: true } },
  items: true,
  payments: { include: { bankTransactions: { where: { requiresReview: false }, select: { provider: true, providerReference: true, amount: true, createdAt: true } } }, orderBy: { createdAt: "desc" as const } },
  assignments: { include: { staff: { select: { id: true, fullName: true, phone: true } }, staffRate: true } },
  damageReports: true,
};

const ensureContractAccess = async (contractId: string, auth: NonNullable<Express.Request["auth"]>) => {
  const contract = await prisma.weddingContract.findUnique({ where: { id: contractId }, include: contractInclude });
  if (!contract) throw new ApiError(404, "Khong tim thay hop dong");
  const canAccess = auth.role === "ADMIN" || contract.customerId === auth.userId || contract.assignments.some((item) => item.staffId === auth.userId);
  if (!canAccess) throw new ApiError(403, "Ban khong co quyen xem hop dong nay");
  return contract;
};

router.post("/", asyncHandler(async (req, res) => {
  const input = createContractSchema.parse(req.body);
  if (!['CUSTOMER', 'ADMIN'].includes(req.auth!.role)) throw new ApiError(403, "Chi khach hang hoac quan tri vien moi co the tao hop dong");
  const customerId = req.auth!.role === "CUSTOMER" ? req.auth!.userId : input.customerId;
  if (!customerId) throw new ApiError(422, "Quan tri vien phai chon khach hang");
  const customer = await prisma.user.findFirst({ where: { id: customerId, role: { code: "CUSTOMER" }, status: "ACTIVE" } });
  if (!customer) throw new ApiError(404, "Khong tim thay khach hang dang hoat dong");
  const data = await createContract(customerId, input);
  await writeAuditLog(req, "CREATE_CONTRACT", "WeddingContract", data.id, { contractCode: data.contractCode });
  res.status(201).json({ success: true, data });
}));

router.get("/", asyncHandler(async (req, res) => {
  if (req.auth!.role !== "ADMIN") throw new ApiError(403, "Chi quan tri vien co the xem danh sach hop dong");
  const status = z.enum(["DRAFT", "PENDING_DEPOSIT", "DEPOSITED", "APPROVED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REJECTED"]).optional().parse(req.query.status);
  const data = await prisma.weddingContract.findMany({ where: status ? { status } : undefined, include: contractInclude, orderBy: { createdAt: "desc" } });
  res.json({ success: true, data });
}));

router.get("/me", asyncHandler(async (req, res) => {
  if (req.auth!.role !== "CUSTOMER") throw new ApiError(403, "API nay danh cho khach hang");
  const data = await prisma.weddingContract.findMany({ where: { customerId: req.auth!.userId }, include: contractInclude, orderBy: { createdAt: "desc" } });
  res.json({ success: true, data });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ensureContractAccess(req.params.id!, req.auth!) });
}));

router.post("/:id/settlement", asyncHandler(async (req, res) => {
  if (req.auth!.role !== "ADMIN") throw new ApiError(403, "Chỉ quản trị viên được chốt bàn giao và quyết toán.");
  const input = z.object({ confirmed: z.literal(true), note: z.string().trim().min(5).max(2000) }).parse(req.body);
  const data = await settleContract(req.params.id!, req.auth!.userId, input.note);
  res.json({ success: true, data });
}));

router.patch("/:id", asyncHandler(async (req, res) => {
  const existing = await ensureContractAccess(req.params.id!, req.auth!);
  if (["COMPLETED", "CANCELLED", "REJECTED"].includes(existing.status)) throw new ApiError(409, "Hợp đồng không còn cho phép chỉnh sửa.");
  if (existing.signature) throw new ApiError(409, "Hop dong da ky dien tu; noi dung chi duoc thay doi bang phu luc moi");
  if (req.auth!.role !== "ADMIN" && (existing.customerId !== req.auth!.userId || !["DRAFT", "PENDING_DEPOSIT"].includes(existing.status))) {
    throw new ApiError(403, "Hop dong khong con duoc phep chinh sua");
  }
  const input = z.object({ hostName: z.string().min(2).optional(), hostPhone: phoneInput.optional(), notes: z.string().max(2000).nullable().optional() }).parse(req.body);
  const data = await prisma.$transaction(async (tx) => {
    const current = await tx.weddingContract.findUniqueOrThrow({ where: { id: existing.id }, include: { signature: true } });
    if (current.signature || !["DRAFT", "PENDING_DEPOSIT"].includes(current.status)) throw new ApiError(409, "Nội dung hợp đồng đã khóa.");
    return tx.weddingContract.update({ where: { id: current.id }, data: input, include: contractInclude });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.json({ success: true, data });
}));

router.patch("/:id/status", asyncHandler(async (req, res) => {
  if (req.auth!.role !== "ADMIN") throw new ApiError(403, "Chi quan tri vien co the doi trang thai");
  const { status } = z.object({ status: z.enum(["DEPOSITED", "APPROVED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REJECTED"]) }).parse(req.body);
  const data = await prisma.$transaction(async (tx) => {
    const existing = await tx.weddingContract.findUnique({ where: { id: req.params.id! }, include: { signature: true } });
    if (!existing) throw new ApiError(404, "Không tìm thấy hợp đồng.");
    if (existing.handedOverAt && ["CANCELLED", "REJECTED"].includes(status)) throw new ApiError(409, "Hợp đồng đã chốt bàn giao, cần hoàn tất quyết toán thay vì hủy.");
    if (["DEPOSITED", "APPROVED", "IN_PROGRESS"].includes(status) && (!existing.signature || Number(existing.paidAmount) < Number(existing.depositAmount))) throw new ApiError(409, "Hợp đồng phải ký và được xác nhận đủ tiền cọc trước khi duyệt hoặc thực hiện.");
    if (status === "COMPLETED" && !existing.handedOverAt) throw new ApiError(409, "Cần chốt bàn giao và quyết toán hư hại trước khi hoàn thành.");
    if (status === "COMPLETED" && Number(existing.remainingAmount) > 0) throw new ApiError(409, "Hợp đồng chưa được thanh toán đủ.");
    const transitions: Record<string, string[]> = { PENDING_DEPOSIT: ["DEPOSITED", "CANCELLED", "REJECTED"], DEPOSITED: ["APPROVED", "CANCELLED", "REJECTED"], APPROVED: ["IN_PROGRESS", "CANCELLED"], IN_PROGRESS: ["COMPLETED", "CANCELLED"] };
    if (!transitions[existing.status]?.includes(status)) throw new ApiError(409, `Không thể chuyển từ ${existing.status} sang ${status}`);
    const data = await tx.weddingContract.update({ where: { id: existing.id }, data: { status, approvedAt: status === "APPROVED" ? new Date() : undefined }, include: contractInclude });
    if (["CANCELLED", "REJECTED"].includes(status)) await tx.staffAssignment.updateMany({ where: { contractId: existing.id, status: { in: ["SCHEDULED", "CHECKED_IN", "CHECKED_OUT"] }, attendance: { is: null } }, data: { status: "CANCELLED" } });
    await tx.notification.create({ data: { userId: data.customerId, title: "Hợp đồng đã cập nhật", message: `Hợp đồng ${data.contractCode} chuyển sang trạng thái ${status}.`, type: "CONTRACT", link: `/customer/contracts/${data.id}` } });
    await tx.auditLog.create({ data: { userId: req.auth!.userId, action: "CHANGE_CONTRACT_STATUS", entityType: "WeddingContract", entityId: data.id, oldData: { status: existing.status }, newData: { status } } });
    return data;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.json({ success: true, data });
}));

router.post("/:id/cancel", asyncHandler(async (req, res) => {
  const contract = await ensureContractAccess(req.params.id!, req.auth!);
  if (req.auth!.role === "STAFF" || (req.auth!.role === "CUSTOMER" && contract.customerId !== req.auth!.userId)) throw new ApiError(403, "Khong co quyen huy hop dong");
  if (["COMPLETED", "CANCELLED"].includes(contract.status)) throw new ApiError(409, "Hop dong khong the huy o trang thai hien tai");
  const data = await prisma.$transaction(async (tx) => {
    const current = await tx.weddingContract.findUniqueOrThrow({ where: { id: contract.id } });
    if (current.handedOverAt || ["COMPLETED", "CANCELLED", "REJECTED"].includes(current.status)) throw new ApiError(409, "Hợp đồng đã bàn giao hoặc đóng, không còn cho phép hủy.");
    if (req.auth!.role === "CUSTOMER") {
      const signature = await tx.contractSignature.findUnique({ where: { contractId: current.id } });
      if (signature || Number(current.paidAmount) > 0 || !["DRAFT", "PENDING_DEPOSIT"].includes(current.status)) throw new ApiError(409, "Hợp đồng đã ký, đã có tiền hoặc đang thực hiện. Vui lòng gửi yêu cầu hỗ trợ để Green Wedding xử lý hủy và đối chiếu các khoản phát sinh.");
    }
    await tx.staffAssignment.updateMany({ where: { contractId: current.id, status: { in: ["SCHEDULED", "CHECKED_IN", "CHECKED_OUT"] }, attendance: { is: null } }, data: { status: "CANCELLED" } });
    return tx.weddingContract.update({ where: { id: current.id }, data: { status: "CANCELLED" } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  await writeAuditLog(req, "CANCEL_CONTRACT", "WeddingContract", data.id);
  res.json({ success: true, data });
}));

router.post("/:id/signature", imageUpload.single("signature"), asyncHandler(async (req, res) => {
  const contract = await ensureContractAccess(req.params.id!, req.auth!);
  if (req.auth!.role !== "CUSTOMER" || contract.customerId !== req.auth!.userId) throw new ApiError(403, "Chi khach hang so huu hop dong moi co the ky");
  if (contract.status !== "PENDING_DEPOSIT" || Number(contract.paidAmount) > 0) throw new ApiError(409, "Hop dong khong con o trang thai cho ky dat coc");
  if (contract.signature) throw new ApiError(409, "Hop dong da duoc ky dien tu");
  const input = z.object({
    signerName: z.string().trim().min(2).max(100),
    agreed: z.preprocess((value) => value === true || value === "true", z.literal(true)),
  }).parse(req.body);
  if (!req.file) throw new ApiError(422, "Vui lòng ký tên trước khi xác nhận.");
  const stored = await storeImage(req.file);
  let data;
  try {
    data = await prisma.$transaction(async (tx) => {
      const current = await tx.weddingContract.findUniqueOrThrow({ where: { id: contract.id }, include: contractInclude });
      if (current.signature || current.status !== "PENDING_DEPOSIT" || Number(current.paidAmount) > 0) throw new ApiError(409, "Hợp đồng không còn cho phép ký.");
      const signature = await tx.contractSignature.create({
      data: {
        contractId: contract.id,
        signerId: req.auth!.userId,
        signerName: input.signerName,
        signatureUrl: stored.url,
        documentHash: contractDocumentHash(current),
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      },
      });
      await sendContractSignedEmail({ contractId: current.id, to: current.customer.email, customerName: current.customer.fullName, contractCode: current.contractCode, eventDate: current.eventDate.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }), totalAmount: `${Number(current.totalAmount).toLocaleString("vi-VN")} VNĐ` }, tx);
      return signature;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (req.file) await deleteStoredImage(stored.url);
    throw error;
  }
  await writeAuditLog(req, "SIGN_CONTRACT", "WeddingContract", contract.id, { signedAt: data.signedAt, documentHash: data.documentHash });
  res.status(201).json({ success: true, data });
}));

router.post("/:id/generate-pdf", asyncHandler(async (req, res) => {
  await ensureContractAccess(req.params.id!, req.auth!);
  res.json({ success: true, data: { url: `/api/contracts/${req.params.id}/pdf` } });
}));

router.get("/:id/pdf", asyncHandler(async (req, res) => {
  const contract = await ensureContractAccess(req.params.id!, req.auth!);
  const document = new PDFDocument({ margin: 48, size: "A4" });
  const font = path.resolve(import.meta.dirname, "../../assets/fonts/NotoSans-Regular.ttf");
  document.font(font);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=${contract.contractCode}.pdf`);
  document.pipe(res);
  const money = (value: unknown) => `${Number(value).toLocaleString("vi-VN")} VNĐ`;
  const paragraph = (text: string) => document.fontSize(10).fillColor("#222222").text(text, { align: "justify", lineGap: 2 }).moveDown(0.35);
  const section = (title: string) => document.moveDown(0.4).fontSize(11).fillColor("#134E4A").text(title, { align: "left" }).moveDown(0.25);
  document.fontSize(12).fillColor("#111111").text("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", { align: "center" });
  document.fontSize(11).text("Độc lập - Tự do - Hạnh phúc", { align: "center" });
  document.text("____________________________", { align: "center" }).moveDown(0.8);
  document.fontSize(17).fillColor("#134E4A").text("HỢP ĐỒNG TỔ CHỨC SỰ KIỆN ĐÁM CƯỚI", { align: "center" });
  document.fontSize(10).fillColor("#333333").text(`Số: ${contract.contractCode}`, { align: "center" }).moveDown();
  paragraph("Căn cứ Bộ luật Dân sự năm 2015; Căn cứ Luật Thương mại năm 2005; Căn cứ nhu cầu và khả năng thực hiện của hai bên.");
  paragraph(`Hôm nay, ngày ${new Date().toLocaleDateString("vi-VN")}, các bên gồm:`);
  section("BÊN A - BÊN SỬ DỤNG DỊCH VỤ");
  paragraph(`Khách hàng: ${contract.customer.fullName}`);
  paragraph(`Người đại diện/Gia chủ: ${contract.hostName} | Điện thoại: ${contract.hostPhone} | Email: ${contract.customer.email}`);
  section("BÊN B - BÊN CUNG CẤP DỊCH VỤ");
  paragraph(`${env.BUSINESS_NAME} | Đại diện: ${env.BUSINESS_REPRESENTATIVE}`);
  paragraph(`Địa chỉ: ${env.BUSINESS_ADDRESS} | Điện thoại: ${env.BUSINESS_PHONE} | Email: ${env.BUSINESS_EMAIL}`);
  paragraph("Hai bên thống nhất ký kết hợp đồng tổ chức sự kiện đám cưới với các điều khoản sau:");
  for (const article of contractArticles) {
    section(article.title);
    for (const content of article.paragraphs) paragraph(`- ${content}`);
  }
  section("PHỤ LỤC 1. THÔNG TIN VÀ GIÁ TRỊ DỊCH VỤ");
  paragraph(`Gói dịch vụ: ${contract.weddingPackage.name} | Số bàn: ${contract.tableCount}`);
  if (contract.pricingVersion >= 2) paragraph("Giá gói đã bao gồm một combo thực đơn được chọn, âm thanh và ánh sáng; không phụ thu các quyền lợi này. Hạng mục tùy chọn khác chỉ tính thêm khi được lựa chọn.");
  paragraph(`Thời gian lắp đặt: ${contract.setupDate.toLocaleString("vi-VN")} | Thời gian tổ chức: ${contract.eventDate.toLocaleString("vi-VN")}`);
  paragraph(`Địa điểm tổ chức: ${contract.formattedAddress ?? contract.address}`);
  paragraph(`Tổng giá trị: ${money(contract.totalAmount)} | Đặt cọc ${Number(contract.depositRate)}%: ${money(contract.depositAmount)} | Còn lại: ${money(contract.remainingAmount)}`);
  if (contract.handedOverAt) {
    section("BIÊN BẢN QUYẾT TOÁN SAU BÀN GIAO");
    paragraph(`Ngày chốt: ${contract.handedOverAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}. Giá trị hợp đồng đã ký: ${money(contract.totalAmount)}. Hư hại đã duyệt: ${money(contract.damageAmount)}. Tổng quyết toán: ${money(Number(contract.totalAmount) + Number(contract.damageAmount))}. Đã nhận: ${money(contract.paidAmount)}. Còn phải thanh toán: ${money(contract.remainingAmount)}.`);
    const settlement = contract.settlement as { note?: string; reports?: Array<{ description: string; status: string; approvedCost: string | null }> } | null;
    for (const report of settlement?.reports ?? []) paragraph(`${report.description}: ${["APPROVED", "RESOLVED"].includes(report.status) ? money(report.approvedCost) : "Không tính phí"}.`);
    if (settlement?.note) paragraph(`Ghi chú: ${settlement.note}`);
  }
  if (contract.items.length) {
    document.fontSize(10).fillColor("#134E4A").text(contract.pricingVersion >= 2 ? "Hạng mục thực hiện:" : "Hạng mục bổ sung:");
    for (const item of contract.items) paragraph(`• ${item.itemName} x ${item.quantity}: ${contract.pricingVersion >= 2 && Number(item.lineTotal) === 0 ? "Đã gồm trong giá gói" : money(item.lineTotal)}`);
  }
  section("PHỤ LỤC 2. THỰC ĐƠN");
  paragraph(contract.menuCombo ? `${contract.menuCombo.groupName} - ${contract.menuCombo.name}` : "Chưa chọn combo thực đơn.");
  for (const item of contract.menuItems) paragraph(`• ${item.selectedDishName}${item.isReplacement ? ` (thay cho ${item.originalDishName})` : ""}`);
  section("XÁC NHẬN VÀ CHỮ KÝ");
  if (document.y > 590) document.addPage();
  const signatureY = document.y + 8;
  const leftX = 48;
  const rightX = 320;
  document.fontSize(10).fillColor("#111111").text("ĐẠI DIỆN BÊN A", leftX, signatureY, { width: 220, align: "center" });
  document.text("ĐẠI DIỆN BÊN B", rightX, signatureY, { width: 220, align: "center" });
  document.fontSize(8).fillColor("#666666").text(contract.signature ? `Ký điện tử lúc ${contract.signature.signedAt.toLocaleString("vi-VN")}` : "Chưa ký điện tử", leftX, signatureY + 18, { width: 220, align: "center" });
  document.text("Chữ ký được xác nhận sẵn", rightX, signatureY + 18, { width: 220, align: "center" });
  if (contract.signature) {
    try {
      const signature = await loadStoredImage(contract.signature.signatureUrl);
      document.image(signature, leftX + 50, signatureY + 38, { fit: [120, 55], align: "center" });
    } catch { document.fontSize(9).fillColor("#777777").text("[Ảnh chữ ký không khả dụng]", leftX, signatureY + 55, { width: 220, align: "center" }); }
  }
  document.font("Times-Italic").fontSize(24).fillColor("#134E4A").text("Sanh", rightX, signatureY + 45, { width: 220, align: "center" });
  document.font(font);
  document.fontSize(9).fillColor("#111111").text(contract.signature?.signerName ?? contract.customer.fullName, leftX, signatureY + 102, { width: 220, align: "center" });
  document.text(env.BUSINESS_REPRESENTATIVE, rightX, signatureY + 102, { width: 220, align: "center" });
  if (contract.signature) document.fontSize(7).fillColor("#777777").text(`Mã xác thực: ${contract.signature.documentHash}`, 48, signatureY + 130, { width: 496, align: "center" });
  document.end();
}));

export { router as contractsRouter };
