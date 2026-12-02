import type { Contract } from "@/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export const SettlementSummary = ({ contract }: { contract: Contract }) => {
  const reports = contract.settlement?.reports ?? contract.damageReports ?? [];
  const damage = contract.handedOverAt ? Number(contract.damageAmount ?? 0) : reports.filter((r) => ["APPROVED", "RESOLVED"].includes(r.status)).reduce((sum, r) => sum + Number(r.approvedCost ?? 0), 0);
  return <section className="space-y-3 rounded-md border border-primary-100 bg-primary-50 p-4 text-sm">
    <h2 className="text-lg font-bold text-primary-900">{contract.handedOverAt ? "Quyết toán sau bàn giao" : "Thanh toán và bàn giao sau tiệc"}</h2>
    {contract.handedOverAt ? <p>Đã chốt lúc {formatDateTime(contract.handedOverAt)}. Chi phí hư hại dưới đây đã được duyệt và cộng vào số còn phải trả.</p> : <p>Sau tiệc, chúng tôi nghiệm thu và chốt báo cáo hư hại. Chi phí đang xem là dự kiến, chỉ cộng vào công nợ khi chốt bàn giao.</p>}
    <dl className="space-y-2"><div className="flex justify-between gap-3"><dt>Giá trị hợp đồng đã ký</dt><dd>{formatCurrency(contract.totalAmount)}</dd></div><div className="flex justify-between gap-3"><dt>Hư hại {contract.handedOverAt ? "đã chốt" : "được duyệt (dự kiến)"}</dt><dd>{formatCurrency(damage)}</dd></div><div className="flex justify-between gap-3 font-semibold"><dt>Tổng {contract.handedOverAt ? "quyết toán" : "dự kiến"}</dt><dd>{formatCurrency(Number(contract.totalAmount) + damage)}</dd></div><div className="flex justify-between gap-3"><dt>Đã thanh toán</dt><dd>{formatCurrency(contract.paidAmount)}</dd></div><div className="flex justify-between gap-3 border-t border-primary-200 pt-2 font-bold"><dt>Còn phải thanh toán{!contract.handedOverAt && " hiện tại"}</dt><dd>{formatCurrency(contract.remainingAmount)}</dd></div></dl>
    {reports.length > 0 && <ul className="space-y-2 border-t border-primary-200 pt-3">{reports.map((r) => <li key={r.id}><span>{r.description}</span> — {["APPROVED", "RESOLVED"].includes(r.status) ? `Được duyệt: ${formatCurrency(r.approvedCost ?? 0)}` : r.status === "REJECTED" ? "Đã từ chối, không thu tiền" : "Chờ duyệt, chưa cộng tiền"}</li>)}</ul>}
    {contract.handedOverAt && !reports.length && <p>Không ghi nhận hư hại, không có chi phí bồi thường.</p>}
    {contract.settlement?.note && <p>Ghi chú bàn giao: {contract.settlement.note}</p>}
  </section>;
};
