import fs from "node:fs";
import nodemailer from "nodemailer";
import { env } from "../dist/config/env.js";
import { getPayOS, payosEnabled } from "../dist/config/payos.js";
import { prisma } from "../dist/config/prisma.js";
const report = { payosConfigured: payosEnabled, smtpVerified: false, testMailAccepted: false, webhookReachable: false, payosOrderRead: false };
try {
  const mail = nodemailer.createTransport({ host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_PORT === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }, connectionTimeout: 10000, socketTimeout: 15000, logger: false, debug: false });
  try { await mail.verify(); report.smtpVerified = true;
    if (process.argv.includes("--send-owner")) { const result = await mail.sendMail({ from: env.SMTP_FROM, to: env.SMTP_USER, subject: "Green Wedding - Kiểm tra kết nối email", text: "Đây là thư kiểm tra kết nối SMTP sau khi cập nhật hệ thống Green Wedding ngày 25/11/2026. Không có hợp đồng hay thanh toán nào được tạo bởi thư này." }); report.testMailAccepted = result.accepted.length > 0; }
  } catch (e) { report.smtpErrorCode = e.code || "SMTP_ERROR"; } finally { mail.close(); }
  if (env.PAYMENT_WEBHOOK_URL) {
    try { const url = new URL("/api/health", env.PAYMENT_WEBHOOK_URL); const r = await fetch(url, { signal: AbortSignal.timeout(10000) }); const body = await r.json(); report.webhookReachable = r.ok && body.success === true; } catch { report.webhookReachable = false; }
  }
  if (payosEnabled) {
    const payments = await prisma.contractPayment.findMany({ where: { metadata: { not: { equals: null } } } }).catch(() => prisma.contractPayment.findMany());
    const orderCode = payments.map(p => p.metadata?.payos?.orderCode).find(Number.isSafeInteger);
    if (orderCode) try { const detail = await getPayOS().paymentRequests.get(orderCode); report.payosOrderRead = Number(detail.orderCode) === orderCode; report.payosOrderStatus = detail.status; } catch (e) { report.payosErrorCode = String(e.code || e.status || "PROVIDER_ERROR"); }
    else report.payosErrorCode = "NO_EXISTING_ORDER";
  }
  fs.mkdirSync("tmp/maintenance-2026-11-25", { recursive: true }); fs.writeFileSync("tmp/maintenance-2026-11-25/integration-status.json", JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} finally { await prisma.$disconnect(); }
