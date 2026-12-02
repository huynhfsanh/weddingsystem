import { useQuery } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/common/AsyncState";

const Head = ({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) => <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-bold">{title}</h2><p className="mt-1 text-sm text-slate-500">{text}</p></div>{action}</div>;

interface BusinessInfo { name: string; phone: string; email: string; address: string; representative: string }
const businessFields: { key: keyof BusinessInfo; label: string }[] = [
  { key: "name", label: "Tên doanh nghiệp" },
  { key: "phone", label: "Số điện thoại" },
  { key: "email", label: "Email liên hệ" },
  { key: "address", label: "Địa chỉ" },
  { key: "representative", label: "Người đại diện" },
];

export const AdminSettingsPage = () => {
  const query = useQuery({ queryKey: ["public-config"], queryFn: async () => (await api.get<{ data: { business: BusinessInfo } }>("/config/public")).data.data });
  if (query.isLoading) return <LoadingState />;
  if (query.isError || !query.data) return <ErrorState message={errorMessage(query.error)} />;
  return <div>
    <Head title="Thông tin doanh nghiệp" text="Thông tin liên hệ và người đại diện của Green Wedding." />
    <Card className="mt-6 max-w-3xl"><CardContent>
      <dl className="divide-y divide-slate-100 text-sm">{businessFields.map(({ key, label }) => <div key={key} className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0 sm:flex-row sm:justify-between sm:gap-6">
        <dt className="text-slate-500">{label}</dt>
        <dd className="break-words font-medium sm:max-w-[65%] sm:text-right">{query.data.business[key]?.trim() || "Chưa cập nhật"}</dd>
      </div>)}</dl>
    </CardContent></Card>
  </div>;
};

interface Audit { id: string; action: string; entityType: string; entityId?: string; userId?: string; createdAt: string; ipAddress?: string }
export const AdminAuditPage = () => {
  const query = useQuery({ queryKey: ["audit"], queryFn: async () => (await api.get<{ data: Audit[] }>("/audit-logs")).data.data });
  return <div><Head title="Nhật ký hệ thống" text="Theo dõi các thao tác quan trọng phục vụ kiểm tra." /><div className="mt-6">{query.isLoading ? <LoadingState /> : query.isError ? <ErrorState message={errorMessage(query.error)} /> : <Card><CardContent className="overflow-x-auto p-0"><table className="data-table"><thead><tr><th>Thời gian</th><th>Hành động</th><th>Đối tượng</th><th>Địa chỉ IP</th></tr></thead><tbody>{query.data?.map((item) => <tr key={item.id}><td>{formatDateTime(item.createdAt)}</td><td className="font-semibold">{item.action}</td><td>{item.entityType} {item.entityId}</td><td>{item.ipAddress || "-"}</td></tr>)}</tbody></table></CardContent></Card>}</div></div>;
};
