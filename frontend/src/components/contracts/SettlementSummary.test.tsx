// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { SettlementSummary } from "./SettlementSummary";
import type { Contract } from "@/types";
it("khách thấy riêng giá gốc, hư hại và nợ cuối; báo cáo bị từ chối không cộng phí", async () => {
  const host = document.createElement("div"); const root = createRoot(host);
  const contract = { totalAmount: 20000000, paidAmount: 10000000, remainingAmount: 10500000, damageAmount: 500000, handedOverAt: "2026-11-19T10:00:00Z", settlement: { note: "Đã đối chiếu với khách", reports: [{ id: "d1", description: "Hỏng ghế", status: "APPROVED", approvedCost: 500000 }, { id: "d2", description: "Báo cáo bị bác", status: "REJECTED", approvedCost: 900000 }] } } as Contract;
  await act(async () => root.render(<SettlementSummary contract={contract} />));
  expect(host.textContent).toContain("Quyết toán sau bàn giao"); expect(host.textContent).toContain("10.500.000"); expect(host.textContent).toContain("20.500.000"); expect(host.textContent).toContain("Đã từ chối, không thu tiền"); expect(host.textContent).not.toContain("900.000");
  await act(async () => root.unmount());
});
