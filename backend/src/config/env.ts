import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ path: path.resolve(import.meta.dirname, "../../.env"), quiet: true });

const optionalString = z.string().trim().optional().transform((value) => value || undefined);
const clientUrls = z.string().default("http://localhost:5173").refine(
  (value) => value.split(",").every((url) => z.string().url().safeParse(url.trim()).success),
  "CLIENT_URL phai la mot hoac nhieu URL hop le, ngan cach bang dau phay",
);

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().url().refine((value) => value.startsWith("mysql://"), "DATABASE_URL phải dùng MySQL"),
  CLIENT_URL: clientUrls,
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  OPENAI_API_KEY: optionalString,
  OPENAI_MODEL: optionalString,
  OPENAI_API_MODE: z.enum(["auto", "responses", "chat_completions"]).default("auto"),
  OPENAI_BASE_URL: z.preprocess((value) => value === "" ? undefined : value, z.string().url().optional()).transform((value) => value?.replace(/\/$/, "")),
  OPENAI_TEMPERATURE: z.coerce.number().min(0).max(2).default(0.3),
  OPENAI_MAX_OUTPUT_TOKENS: z.coerce.number().int().positive().default(800),
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: optionalString,
  SMTP_PASSWORD: optionalString,
  SMTP_FROM: z.preprocess(value => value === "" ? undefined : value, z.string().email().optional()),
  GOOGLE_MAPS_SERVER_KEY: optionalString,
  PAYOS_CLIENT_ID: optionalString,
  PAYOS_API_KEY: optionalString,
  PAYOS_CHECKSUM_KEY: optionalString,
  CASSO_API_KEY: optionalString,
  CASSO_WEBHOOK_SECRET: optionalString,
  CASSO_WEBHOOK_VERSION: z.enum(["legacy", "v2"]).default("legacy"),
  CASSO_BANK_BIN: z.string().regex(/^\d{6}$/).optional().or(z.literal("")).transform((value) => value || undefined),
  CASSO_API_URL: z.string().url().default("https://oauth.casso.vn/v2"),
  CASSO_ACCOUNT_NUMBER: optionalString,
  CASSO_ACCOUNT_NAME: optionalString,
  CASSO_BANK_NAME: optionalString,
  PAYMENT_WEBHOOK_URL: optionalString,
  BUSINESS_NAME: z.string().default("Green Wedding"),
  BUSINESS_PHONE: z.string().default("0799392717"),
  BUSINESS_EMAIL: z.string().email().default("huynhsanh2k4@gmail.com"),
  BUSINESS_ADDRESS: z.string().default("Điện Bàn Bắc, Đà Nẵng"),
  BUSINESS_REPRESENTATIVE: z.string().default("Huỳnh Trần Sơn Sanh"),
  DEFAULT_DEPOSIT_RATE: z.coerce.number().min(1).max(100).default(50),
  DEFAULT_ASSIGNMENT_BUFFER_MINUTES: z.coerce.number().int().min(0).default(30),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("Cau hinh moi truong khong hop le", parsed.error.flatten().fieldErrors);
  throw new Error("Khong the khoi dong do cau hinh moi truong khong hop le");
}

if (parsed.data.NODE_ENV === "production") {
  if (!process.env.DATABASE_URL) throw new Error("Production cần cấu hình DATABASE_URL.");
  if (parsed.data.JWT_SECRET === parsed.data.JWT_REFRESH_SECRET) throw new Error("Hai JWT secret phải khác nhau.");
  if (parsed.data.CLIENT_URL.split(",").some((value) => { const url = new URL(value.trim()); return url.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname); })) throw new Error("CLIENT_URL production phải dùng HTTPS.");
  if ([parsed.data.JWT_SECRET, parsed.data.JWT_REFRESH_SECRET].some((secret) => /development|replace-with|change-this/i.test(secret))) {
    throw new Error("JWT_SECRET va JWT_REFRESH_SECRET phai duoc thay doi trong production");
  }
}

export const env = parsed.data;
