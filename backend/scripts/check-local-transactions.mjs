import assert from "node:assert/strict";
import path from "node:path";
import { randomUUID } from "node:crypto";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env"), quiet: true });
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(process.env.DATABASE_URL || "").hostname)) throw new Error("Chỉ được kiểm tra database local.");
const db = new PrismaClient(); const rollback = new Error("ROLLBACK_QA");
const reference = `qa:${randomUUID()}`; let assignmentId;
try {
  try {
    await db.$transaction(async (tx) => {
      const assignment = await tx.staffAssignment.findFirst({ where: { attendance: { is: null } } });
      if (assignment) {
        assignmentId = assignment.id;
        await tx.attendance.create({ data: { assignmentId, workDate: new Date(), status: "PENDING" } });
        await assert.rejects(() => tx.attendance.create({ data: { assignmentId, workDate: new Date(), status: "PENDING" } }), (error) => error.code === "P2002");
      }
      await tx.bankTransaction.create({ data: { providerReference: reference, provider: "qa", amount: 1, payload: { test: true } } });
      await assert.rejects(() => tx.bankTransaction.create({ data: { providerReference: reference, provider: "qa", amount: 1, payload: { test: true } } }), (error) => error.code === "P2002");
      throw rollback;
    });
  } catch (error) { if (error !== rollback) throw error; }
  assert.equal(await db.bankTransaction.count({ where: { providerReference: reference } }), 0);
  if (assignmentId) assert.equal(await db.attendance.count({ where: { assignmentId } }), 0);
  console.log("Đạt unique providerReference và rollback BankTransaction trên MySQL thật.");
  console.log(assignmentId ? "Đạt unique assignmentId và rollback Attendance trên MySQL thật." : "Không có ca để kiểm tra unique Attendance; đã bỏ qua phần này.");
  console.log("Không để lại bản ghi QA trong database.");
} finally { await db.$disconnect(); }
