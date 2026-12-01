import { vietnamDateKey } from "./vietnam-time.js";

interface Payment { id: string; receivedAmount: unknown; paidAt: Date | null; createdAt: Date }
interface ReceiptAudit { entityId: string | null; createdAt: Date; newData: unknown }
export const receiptRevenueByMonth = (payments: Payment[], events: ReceiptAudit[]) => {
  const remaining = new Map(payments.map((p) => [p.id, Number(p.receivedAmount)]));
  const months = new Map<string, { month: string; amount: number; estimatedAmount: number }>();
  const seen = new Set<string>();
  const add = (date: Date, amount: number, estimated: boolean) => {
    const month = vietnamDateKey(date).slice(0, 7);
    const row = months.get(month) ?? { month, amount: 0, estimatedAmount: 0 };
    row.amount += amount; if (estimated) row.estimatedAmount += amount;
    months.set(month, row);
  };
  for (const event of [...events].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
    if (!event.entityId || !event.newData || typeof event.newData !== "object" || Array.isArray(event.newData)) continue;
    const data = event.newData as Record<string, unknown>;
    if (typeof data.providerReference !== "string" || seen.has(data.providerReference) || typeof data.amount !== "number" || !Number.isFinite(data.amount) || data.amount <= 0) continue;
    seen.add(data.providerReference);
    const available = remaining.get(event.entityId) ?? 0;
    const credited = Math.min(available, data.amount);
    if (credited <= 0) continue;
    add(event.createdAt, credited, false); remaining.set(event.entityId, available - credited);
  }
  // Dữ liệu cũ thiếu chứng từ từng lần: giữ tổng đã thu và đánh dấu phân bổ ước tính.
  for (const payment of payments) {
    const amount = remaining.get(payment.id) ?? 0;
    if (Number.isFinite(amount) && amount > 0) add(payment.paidAt ?? payment.createdAt, amount, true);
  }
  return [...months.values()].sort((a, b) => a.month.localeCompare(b.month));
};
