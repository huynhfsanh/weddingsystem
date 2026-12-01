import type { Prisma } from "@prisma/client";
import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";

export const emailEnabled = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD && env.SMTP_FROM);
const transporter = emailEnabled ? nodemailer.createTransport({ host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_PORT === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }, connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 10000, logger: false, debug: false }) : null;
export const escapeEmailHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]!));
export const sendEmail = async (input: { to: string; subject: string; text: string; html: string }) => {
  if (!transporter || !env.SMTP_FROM) return false;
  try { const result = await transporter.sendMail({ from: env.SMTP_FROM, ...input }); return Array.isArray(result.accepted) && result.accepted.length > 0; }
  catch (error) { console.warn("Gửi email chưa thành công", (error as { code?: string }).code || "SMTP_ERROR"); return false; }
};

let active: Promise<void> | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
export const flushEmailQueue = () => {
  if (!emailEnabled) return Promise.resolve();
  if (active) return active;
  active = (async () => {
    const now = new Date();
    const jobs = await prisma.emailNotification.findMany({ where: { sentAt: null, attempts: { lt: 5 }, nextAttemptAt: { lte: now }, OR: [{ lockedUntil: null }, { lockedUntil: { lt: now } }] }, orderBy: { createdAt: "asc" }, take: 5 });
    for (const job of jobs) {
      const claimed = await prisma.emailNotification.updateMany({ where: { id: job.id, sentAt: null, attempts: { lt: 5 }, OR: [{ lockedUntil: null }, { lockedUntil: { lt: new Date() } }] }, data: { lockedUntil: new Date(Date.now() + 120000), attempts: { increment: 1 } } });
      if (!claimed.count) continue;
      const sent = await sendEmail({ to: job.recipient, subject: job.subject, text: job.text, html: job.html });
      await prisma.emailNotification.update({ where: { id: job.id }, data: { sentAt: sent ? new Date() : null, lockedUntil: null, lastErrorCode: sent ? null : "SMTP_SEND_FAILED", nextAttemptAt: new Date(Date.now() + Math.min(1800000, 30000 * 2 ** job.attempts)) } });
    }
  })().finally(() => { active = undefined; });
  return active;
};
export const startEmailWorker = () => {
  if (timer) return;
  const run = () => { void flushEmailQueue().catch(() => console.warn("Hàng đợi email chưa xử lý được; sẽ thử lại.")); };
  timer = setInterval(run, 30000); timer.unref(); run();
};
export const stopEmailWorker = async () => { if (timer) clearInterval(timer); timer = undefined; await active?.catch(() => undefined); transporter?.close(); };
const queueEmail = async (eventKey: string, input: { to: string; subject: string; text: string; html: string }, db: Pick<Prisma.TransactionClient, "emailNotification"> = prisma) => {
  await db.emailNotification.upsert({ where: { eventKey }, update: {}, create: { eventKey, recipient: input.to, subject: input.subject, text: input.text, html: input.html } });
  if (db === prisma) void flushEmailQueue().catch(() => console.warn("Email đã được xếp hàng, chờ gửi lại."));
  return true;
};
const contractUrl = (id: string) => `${env.CLIENT_URL.split(",")[0]!.replace(/\/$/, "")}/customer/contracts/${encodeURIComponent(id)}`;
export const sendContractSignedEmail = (input: { to: string; customerName: string; contractCode: string; eventDate: string; totalAmount: string; contractId: string }, db: Pick<Prisma.TransactionClient, "emailNotification"> = prisma) => {
  const url = contractUrl(input.contractId);
  return queueEmail(`contract-signed:${input.contractCode}`, { to: input.to, subject: `Green Wedding - Hợp đồng ${input.contractCode} đã ký`, text: `Xin chào ${input.customerName}, hợp đồng ${input.contractCode} đã được ký điện tử. Ngày tổ chức: ${input.eventDate}. Giá trị: ${input.totalAmount}. Xem và tải hợp đồng tại ${url}`, html: `<p>Xin chào <b>${escapeEmailHtml(input.customerName)}</b>,</p><p>Hợp đồng <b>${escapeEmailHtml(input.contractCode)}</b> đã được ký điện tử.</p><p>Ngày tổ chức: ${escapeEmailHtml(input.eventDate)}<br/>Giá trị hợp đồng: ${escapeEmailHtml(input.totalAmount)}</p><p><a href="${escapeEmailHtml(url)}">Xem và tải hợp đồng</a></p>` }, db);
};
export const sendPaymentSuccessEmail = (input: { to: string; customerName: string; contractCode: string; contractId: string; receiptReference: string; amount: string; status: string; remainingAmount: string }, db: Pick<Prisma.TransactionClient, "emailNotification"> = prisma) => {
  const status = ({ SUCCESS: "Đã thanh toán đủ khoản thu", PARTIAL: "Đã nhận một phần", OVERPAID: "Đã nhận tiền, có phần dư cần đối chiếu" } as Record<string, string>)[input.status] || "Đã ghi nhận thanh toán";
  const url = contractUrl(input.contractId);
  return queueEmail(`payment-received:${input.receiptReference}`, { to: input.to, subject: `Green Wedding - Xác nhận thanh toán ${input.contractCode}`, text: `Xin chào ${input.customerName}, đã ghi nhận ${input.amount} cho hợp đồng ${input.contractCode}. ${status}. Tổng còn phải thanh toán: ${input.remainingAmount}. Xem chi tiết tại ${url}`, html: `<p>Xin chào <b>${escapeEmailHtml(input.customerName)}</b>,</p><p>Đã ghi nhận <b>${escapeEmailHtml(input.amount)}</b> cho hợp đồng <b>${escapeEmailHtml(input.contractCode)}</b>.</p><p>${escapeEmailHtml(status)}<br/>Tổng còn phải thanh toán: <b>${escapeEmailHtml(input.remainingAmount)}</b></p><p><a href="${escapeEmailHtml(url)}">Xem thanh toán và hợp đồng</a></p>` }, db);
};
