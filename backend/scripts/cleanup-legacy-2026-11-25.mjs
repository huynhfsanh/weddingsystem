import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { prisma } from "../dist/config/prisma.js";

// Chỉ dùng cho nhóm dữ liệu cũ được chủ dự án cho phép xóa ngày 25/11/2026.
const cutoff = new Date("2026-11-25T00:00:00+07:00");
const scope = process.env.CLEANUP_SCOPE;
if (!["host", "docker"].includes(scope)) throw new Error("Cần chọn CLEANUP_SCOPE host hoặc docker.");
const folder = path.resolve(process.env.CLEANUP_BACKUP_DIR || `tmp/maintenance-2026-11-25/${scope}`);
fs.mkdirSync(folder, { recursive: true });
const include = { signature: true, items: true, menuItems: true, payments: { include: { bankTransactions: true } }, assignments: { include: { attendance: true, photos: true } }, damageReports: { include: { costItems: true } } };
const hash = rows => createHash("sha256").update(JSON.stringify(rows)).digest("hex");
const candidates = async db => {
  const rows = await db.weddingContract.findMany({ where: { createdAt: { lt: cutoff } }, include, orderBy: { id: "asc" } });
  return rows.filter(c => {
    const unsignedUnpaid = !c.signature && Number(c.paidAmount) === 0 && c.payments.every(p => Number(p.receivedAmount) === 0);
    const missingSignature = !c.signature && ["DEPOSITED", "APPROVED", "IN_PROGRESS"].includes(c.status);
    const missingReceipts = c.payments.some(p => Number(p.receivedAmount) > p.bankTransactions.filter(b => !b.requiresReview).reduce((n, b) => n + Number(b.amount || 0), 0) + 0.01);
    return unsignedUnpaid || missingSignature || missingReceipts;
  });
};
try {
  if (!process.argv.includes("--apply")) {
    const rows = await candidates(prisma);
    const plan = { scope, cutoff, createdAt: new Date(), hash: hash(rows), ids: rows.map(c => c.id), rows };
    fs.writeFileSync(path.join(folder, "delete-plan.json"), JSON.stringify(plan, null, 2), { flag: "wx", mode: 0o600 });
    console.log(JSON.stringify({ scope, plannedContracts: rows.length, plannedPayments: rows.reduce((n, c) => n + c.payments.length, 0), backupSaved: true }));
  } else {
    const plan = JSON.parse(fs.readFileSync(path.join(folder, "delete-plan.json"), "utf8"));
    if (plan.scope !== scope || new Date(plan.cutoff).getTime() !== cutoff.getTime()) throw new Error("Sai phạm vi sao lưu.");
    const result = await prisma.$transaction(async tx => {
      const current = await candidates(tx);
      if (hash(current) !== plan.hash) throw new Error("Dữ liệu đã thay đổi; chưa xóa. Cần lập bản sao/danh sách mới.");
      if (!plan.ids.length) return { count: 0 };
      const contractId = { in: plan.ids };
      const payments = current.flatMap(c => c.payments);
      const assignments = current.flatMap(c => c.assignments).map(a => a.id);
      // Giữ nguyên mã giao dịch đã nhận để webhook gửi lại không cộng tiền lần nữa.
      await tx.bankTransaction.updateMany({ where: { paymentId: { in: payments.map(p => p.id) } }, data: { paymentId: null, requiresReview: true, reviewReason: "Hợp đồng lịch sử đã được chủ dự án yêu cầu xóa; chứng từ được lưu trữ riêng." } });
      await tx.attendance.deleteMany({ where: { assignmentId: { in: assignments } } });
      await tx.damageReport.deleteMany({ where: { contractId } });
      await tx.staffAssignment.deleteMany({ where: { contractId } });
      await tx.contractSignature.deleteMany({ where: { contractId } });
      await tx.notification.deleteMany({ where: { OR: plan.ids.map(id => ({ link: { contains: `/contracts/${id}` } })) } });
      const deleted = await tx.weddingContract.deleteMany({ where: { id: contractId } });
      await tx.auditLog.create({ data: { action: "CLEANUP_LEGACY_CONTRACTS", entityType: "WeddingContract", newData: { scope, ids: plan.ids, archiveHash: plan.hash, authorizedByOwner: true } } });
      return deleted;
    }, { isolationLevel: "Serializable", timeout: 30000 });
    fs.writeFileSync(path.join(folder, "delete-result.json"), JSON.stringify({ scope, deletedContracts: result.count, completedAt: new Date(), archiveHash: plan.hash }, null, 2), { flag: "wx" });
    console.log(JSON.stringify({ scope, deletedContracts: result.count, replayProtectionPreserved: true }));
  }
} finally { await prisma.$disconnect(); }
