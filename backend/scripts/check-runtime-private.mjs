import nodemailer from "nodemailer";
import { env } from "../dist/config/env.js";
import { prisma } from "../dist/config/prisma.js";
try {
  const migrations = await prisma.$queryRaw`SELECT COUNT(*) n FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
  const config = await (await fetch("http://127.0.0.1:4000/api/config/public")).json();
  const mail = nodemailer.createTransport({ host: env.SMTP_HOST, port: env.SMTP_PORT, secure: env.SMTP_PORT === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }, connectionTimeout: 10000, socketTimeout: 15000, logger: false, debug: false });
  let smtpVerified = false; try { await mail.verify(); smtpVerified = true; } catch {} finally { mail.close(); }
  const missing = await prisma.$queryRaw`SELECT COUNT(*) n FROM contract_payments p WHERE p.received_amount > COALESCE((SELECT SUM(b.amount) FROM bank_transactions b WHERE b.payment_id=p.id AND b.requires_review=0),0)+0.01`;
  console.log(JSON.stringify({ migrations: Number(migrations[0].n), payosEnabled: config.data.integrations.payos, smtpVerified, legacyPaymentsWithoutReceipts: Number(missing[0].n), cloudinaryConfigured: Object.keys(process.env).some(k => k.startsWith("CLOUDINARY_")) }));
} finally { await prisma.$disconnect(); }
