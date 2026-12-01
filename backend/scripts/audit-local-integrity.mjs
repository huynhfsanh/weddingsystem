import { Prisma } from "@prisma/client";
import { prisma } from "../dist/config/prisma.js";
import { RESERVED_CONTRACT_STATUSES, MAX_EVENTS_PER_DAY } from "../dist/domain/booking-policy.js";
import fs from "node:fs";
import path from "node:path";
// Chỉ in số lượng, không xuất tên, số điện thoại, mã hợp đồng hoặc bí mật.
try {
  const [totals, dates, zero, paidUnsigned, prematureCompleted, stalePending, overCapacity, multiDebt] = await Promise.all([
    prisma.$queryRaw`SELECT COUNT(*) n FROM wedding_contracts WHERE ABS(remaining_amount - GREATEST(0, total_amount + damage_amount - paid_amount)) > 0.01`,
    prisma.$queryRaw`SELECT COUNT(*) n FROM wedding_contracts WHERE setup_date > event_date`,
    prisma.weddingContract.count({ where: { totalAmount: { lte: 0 }, status: { notIn: ["CANCELLED", "REJECTED"] } } }),
    prisma.weddingContract.count({ where: { status: { in: ["DEPOSITED", "APPROVED", "IN_PROGRESS"] }, signature: { is: null } } }),
    prisma.weddingContract.count({ where: { status: "COMPLETED", remainingAmount: { gt: 0 } } }),
    prisma.weddingContract.count({ where: { status: "PENDING_DEPOSIT", paidAmount: 0, createdAt: { lt: new Date(Date.now() - 48 * 3600000) } } }),
    prisma.$queryRaw(Prisma.sql`SELECT COUNT(*) n FROM (SELECT DATE(CONVERT_TZ(event_date,'+00:00','+07:00')) d FROM wedding_contracts WHERE status IN (${Prisma.join(RESERVED_CONTRACT_STATUSES)}) GROUP BY d HAVING COUNT(*) > ${MAX_EVENTS_PER_DAY}) days_over`),
    prisma.$queryRaw`SELECT COUNT(*) n FROM (SELECT customer_id FROM wedding_contracts WHERE status NOT IN ('CANCELLED','REJECTED') AND remaining_amount > 0 GROUP BY customer_id HAVING COUNT(*) > 1) debt_users`,
  ]);
  console.log(JSON.stringify({ balanceMismatch: Number(totals[0].n), invalidDateOrder: Number(dates[0].n), activeZeroValue: zero, activePaidStateWithoutSignature: paidUnsigned, completedWithDebt: prematureCompleted, unpaidPendingOlderThan48h: stalePending, daysOverThreeEvents: Number(overCapacity[0].n), customersWithMultipleUnpaidContracts: Number(multiDebt[0].n) }));
  if (process.argv.includes("--details")) {
    const select = { id: true, contractCode: true, customerId: true, status: true, totalAmount: true, paidAmount: true, remainingAmount: true };
    const unsigned = await prisma.weddingContract.findMany({ where: { status: { in: ["DEPOSITED", "APPROVED", "IN_PROGRESS"] }, signature: { is: null } }, select });
    const debtIds = await prisma.$queryRaw`SELECT customer_id FROM wedding_contracts WHERE status NOT IN ('CANCELLED','REJECTED') AND remaining_amount > 0 GROUP BY customer_id HAVING COUNT(*) > 1`;
    const debt = debtIds.length ? await prisma.weddingContract.findMany({ where: { customerId: { in: debtIds.map((row) => row.customer_id) }, status: { notIn: ["CANCELLED", "REJECTED"] }, remainingAmount: { gt: 0 } }, select }) : [];
    const folder = path.resolve(import.meta.dirname, "../../tmp/audit-2026-11-20"); fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "manual-review.json"), JSON.stringify({ unsigned, multipleUnpaidContracts: debt, note: "Chỉ đối chiếu, chưa sửa hồ sơ hoặc số tiền. Không công khai tệp này." }, null, 2), { mode: 0o600 });
    console.log("Đã ghi chi tiết riêng trong tmp/audit-2026-11-20/manual-review.json (ngoài Git/bộ image).");
  }
} finally { await prisma.$disconnect(); }
