import { expect, it } from "vitest";
import { receiptRevenueByMonth } from "../src/domain/revenue.js";
const payment = { id: "p1", receivedAmount: 100, paidAt: new Date("2026-12-01T02:00:00Z"), createdAt: new Date("2026-10-01T00:00:00Z") };
it("thu từng phần qua hai tháng được phân bổ theo ngày từng chứng từ, không dồn vào tháng cuối", () => {
  expect(receiptRevenueByMonth([payment], [{ entityId: "p1", createdAt: new Date("2026-11-05T00:00:00Z"), newData: { amount: 40, providerReference: "cash:1" } }, { entityId: "p1", createdAt: payment.paidAt!, newData: { amount: 60, providerReference: "cash:2" } }])).toEqual([{ month: "2026-11", amount: 40, estimatedAmount: 0 }, { month: "2026-12", amount: 60, estimatedAmount: 0 }]);
});
it("dùng tháng Việt Nam và không cộng trùng mã chứng từ", () => {
  const row = { entityId: "p1", createdAt: new Date("2026-10-31T18:00:00Z"), newData: { amount: 100, providerReference: "bank:1" } };
  expect(receiptRevenueByMonth([payment], [row, row])).toEqual([{ month: "2026-11", amount: 100, estimatedAmount: 0 }]);
});
it("dữ liệu cũ thiếu lịch sử giữ tổng tiền nhưng đánh dấu phần tháng ước tính", () => {
  expect(receiptRevenueByMonth([{ ...payment, receivedAmount: 50 }], [])).toEqual([{ month: "2026-12", amount: 50, estimatedAmount: 50 }]);
});
it("không phân bổ quá số tiền được ghi nhận trên khoản thu", () => {
  expect(receiptRevenueByMonth([payment], [{ entityId: "p1", createdAt: payment.paidAt!, newData: { amount: 200, providerReference: "bank:1" } }])[0]?.amount).toBe(100);
});
