import path from "node:path";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env"), quiet: true });
const db = new PrismaClient();
try {
  const tables = await db.$queryRaw`SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()`;
  console.log(JSON.stringify({ tables: tables.map((row) => row.name), attendanceReady: tables.some((row) => row.name === "attendances"), bankLedgerReady: tables.some((row) => row.name === "bank_transactions") }));
} finally { await db.$disconnect(); }
