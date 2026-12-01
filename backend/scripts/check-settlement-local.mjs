import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
// Kiểm chứng local, không gửi email hoặc gọi provider bên ngoài.
process.env.SMTP_HOST = "";
process.env.OPENAI_API_KEY = "";
const { env } = await import("../dist/config/env.js");
const databaseHosts = ["localhost", "127.0.0.1", "[::1]", ...(process.env.QA_DOCKER_LOCAL === "1" ? ["mysql"] : [])];
if (!databaseHosts.includes(new URL(env.DATABASE_URL).hostname)) throw new Error("Chỉ kiểm chứng MySQL local hoặc Docker QA được chỉ định.");
const { prisma } = await import("../dist/config/prisma.js");
const { signAccessToken } = await import("../dist/utils/jwt.js");
const { applyTransfer } = await import("../dist/services/payment.service.js");
const { contractDocumentHash } = await import("../dist/services/contract-document.service.js");
const { answerChatMessage } = await import("../dist/services/chatbot.service.js");
const tag = `qa-settlement-${randomUUID()}`;
const users = []; let contractId; let assignmentId; let rateId;
const base = process.env.SMOKE_API_URL || "http://127.0.0.1:4000/api";
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(base).hostname)) throw new Error("Chỉ kiểm chứng API local.");
const call = async (route, role, body, method = "POST") => fetch(base + route, { method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${signAccessToken(users.find((u) => u.role === role).id, role, 0)}` }, body: JSON.stringify(body) });
try {
  for (const code of ["CUSTOMER", "ADMIN"]) {
    const role = await prisma.role.findUniqueOrThrow({ where: { code } });
    const user = await prisma.user.create({ data: { email: `${tag}-${code}@example.test`, fullName: "QA quyết toán không lưu", passwordHash: "qa-no-login", roleId: role.id } });
    users.push({ id: user.id, role: code });
  }
  const customer = users[0].id; const admin = users[1].id;
  const pkg = await prisma.weddingPackage.findFirstOrThrow({ where: { isActive: true } });
  const contract = await prisma.weddingContract.create({ data: { contractCode: tag, customerId: customer, packageId: pkg.id, hostName: "QA quyết toán", hostPhone: "0900000000", tableCount: 20, setupDate: new Date("2020-01-01"), eventDate: new Date("2020-01-02"), address: "Địa chỉ kiểm thử local", subtotal: 20000000, totalAmount: 20000000, depositRate: 50, depositAmount: 10000000, paidAmount: 10000000, remainingAmount: 10000000, status: "IN_PROGRESS", signature: { create: { signerId: customer, signerName: "QA", signatureUrl: "https://example.test/qa.png", documentHash: "qa" } }, payments: { create: { type: "DEPOSIT", expectedAmount: 10000000, receivedAmount: 10000000, status: "SUCCESS", transactionCode: `${tag}-deposit`, transferContent: `${tag}-deposit` } } } });
  contractId = contract.id;
  const doc = await prisma.weddingContract.findUniqueOrThrow({ where: { id: contractId }, include: { items: true, menuItems: true } });
  const hash = contractDocumentHash(doc);
  const rate = await prisma.staffRate.create({ data: { jobName: tag, amount: 0 } }); rateId = rate.id;
  const assignment = await prisma.staffAssignment.create({ data: { contractId, staffId: admin, staffRateId: rateId, title: tag, startTime: new Date("2020-01-01"), endTime: new Date("2020-01-02"), wageAmount: 0, status: "COMPLETED" } }); assignmentId = assignment.id;
  await prisma.attendance.create({ data: { assignmentId, workDate: new Date("2020-01-01"), status: "PENDING" } });
  await assert.rejects(() => prisma.attendance.create({ data: { assignmentId, workDate: new Date("2020-01-01"), status: "PENDING" } }), (error) => error.code === "P2002");
  const damage = await prisma.damageReport.create({ data: { contractId, assignmentId, reporterId: admin, description: "QA ghế hư cần duyệt", approvedCost: null } });
  assert.equal((await call(`/damages/${damage.id}/review`, "ADMIN", { status: "PENDING", approvedCost: null, reviewNote: "QA lưu ghi chú khi đang chờ" }, "PATCH")).status, 200);
  const photo = await prisma.assignmentPhoto.create({ data: { assignmentId, uploaderId: admin, type: "DAMAGE_ISSUE", url: "https://example.test/qa-evidence.jpg" } });
  assert.equal((await call(`/photos/${photo.id}`, "ADMIN", undefined, "DELETE")).status, 409);
  assert.equal((await call(`/contracts/${contractId}/settlement`, "CUSTOMER", { confirmed: true, note: "QA bàn giao" })).status, 403);
  assert.equal((await call(`/contracts/${contractId}/settlement`, "ADMIN", { confirmed: true, note: "QA bàn giao" })).status, 409);
  assert.equal((await call(`/damages/${damage.id}/review`, "ADMIN", { status: "APPROVED", approvedCost: 500000 }, "PATCH")).status, 200);
  assert.equal((await call(`/contracts/${contractId}/settlement`, "ADMIN", { confirmed: true, note: "QA đã đối chiếu khách" })).status, 200);
  assert.equal((await call(`/contracts/${contractId}/settlement`, "ADMIN", { confirmed: true, note: "QA gửi lại" })).status, 200);
  assert.equal((await call(`/damages/${damage.id}/review`, "ADMIN", { status: "APPROVED", approvedCost: 999999 }, "PATCH")).status, 409);
  assert.equal((await call(`/assignments/${assignmentId}`, "ADMIN", { title: "QA không được sửa sau bàn giao" }, "PATCH")).status, 409);
  assert.equal((await call(`/assignments/${assignmentId}/photos`, "ADMIN", { type: "DAMAGE_ISSUE", url: "https://example.test/qa-new.jpg" })).status, 409);
  const settled = await prisma.weddingContract.findUniqueOrThrow({ where: { id: contractId }, include: { items: true, menuItems: true } });
  assert.equal(Number(settled.remainingAmount), 10500000); assert.equal(Number(settled.totalAmount), 20000000); assert.equal(contractDocumentHash(settled), hash);
  const payments = await prisma.contractPayment.findMany({ where: { contractId, type: "REMAINING" } }); assert.equal(payments.length, 1);
  assert.equal((await call(`/contracts/${contractId}/status`, "ADMIN", { status: "COMPLETED" }, "PATCH")).status, 409);
  const transfer = (reference, amount) => ({ provider: "cash", reference: `${tag}-${reference}`, amount, paymentId: payments[0].id, actorId: admin, payload: { qa: true } });
  const adminHeaders = { Authorization: `Bearer ${signAccessToken(admin, "ADMIN", 0)}` };
  const revenueBefore = Number((await (await fetch(base + "/admin/dashboard/summary", { headers: adminHeaders })).json()).data.revenue);
  await applyTransfer(transfer("1", 5000000)); await applyTransfer(transfer("1", 5000000));
  const revenueAfter = Number((await (await fetch(base + "/admin/dashboard/summary", { headers: adminHeaders })).json()).data.revenue);
  assert.equal(revenueAfter - revenueBefore, 5000000);
  const revenueMonths = (await (await fetch(base + "/admin/dashboard/revenue", { headers: adminHeaders })).json()).data;
  assert.ok(Array.isArray(revenueMonths));
  const partial = await prisma.weddingContract.findUniqueOrThrow({ where: { id: contractId } }); assert.equal(Number(partial.remainingAmount), 5500000);
  await applyTransfer(transfer("2", 5500000));
  assert.equal((await call(`/contracts/${contractId}/status`, "ADMIN", { status: "COMPLETED" }, "PATCH")).status, 200);
  const final = await prisma.weddingContract.findUniqueOrThrow({ where: { id: contractId } }); assert.equal(Number(final.remainingAmount), 0); assert.equal(Number(final.paidAmount), 20500000);
  for (const question of ["Thực đơn có mất thêm phí không?", "Âm thanh ánh sáng có phụ thu không?", "Đặt cọc bao nhiêu phần trăm?", "Bàn giao xong có hư hại thì thanh toán thế nào?"]) {
    const answer = await answerChatMessage(question, []); assert.equal(answer.mode, "DATABASE"); assert.doesNotMatch(answer.content, /Dự toán|cần đăng nhập/);
  }
  console.log("Đạt MySQL/API local: phân quyền; quyết toán; giữ ảnh bằng chứng; khóa ca/ảnh sau bàn giao; giữ hash; thu từng phần/replay; doanh thu gồm tiền trả một phần; chỉ hoàn thành khi đủ tiền; chatbot đúng ý.");
} finally {
  if (contractId) {
    await prisma.auditLog.deleteMany({ where: { userId: { in: users.map((u) => u.id) } } });
    await prisma.notification.deleteMany({ where: { userId: { in: users.map((u) => u.id) } } });
    const payments = await prisma.contractPayment.findMany({ where: { contractId }, select: { id: true } });
    await prisma.bankTransaction.deleteMany({ where: { paymentId: { in: payments.map((p) => p.id) }, providerReference: { startsWith: `cash:${tag}-` } } });
    await prisma.contractPayment.deleteMany({ where: { contractId } });
    await prisma.damageReport.deleteMany({ where: { contractId } });
    if (assignmentId) { await prisma.attendance.deleteMany({ where: { assignmentId } }); await prisma.staffAssignment.deleteMany({ where: { id: assignmentId, contractId } }); }
    await prisma.contractSignature.deleteMany({ where: { contractId } });
    await prisma.weddingContract.deleteMany({ where: { id: contractId, contractCode: tag } });
  }
  if (rateId) await prisma.staffRate.deleteMany({ where: { id: rateId, jobName: tag } });
  await prisma.user.deleteMany({ where: { id: { in: users.map((u) => u.id) }, email: { startsWith: tag } } });
  await prisma.$disconnect();
}
