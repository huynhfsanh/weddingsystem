import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { vietnamDateKey } from "@/lib/vietnam-time";
import { formatDateTime } from "@/lib/utils";
import type { AttendanceShift, AttendanceState, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/common/AsyncState";

const labels: Record<AttendanceState, string> = { NONE: "Chưa chấm công", PENDING: "Chờ xác nhận", APPROVED: "Đã xác nhận", REJECTED: "Đã từ chối" };
const colors: Record<AttendanceState, string> = { NONE: "bg-slate-100 text-slate-700", PENDING: "bg-amber-100 text-amber-800", APPROVED: "bg-emerald-100 text-emerald-800", REJECTED: "bg-red-100 text-red-800" };
const Badge = ({ state }: { state: AttendanceState }) => <span className={`inline-block max-w-full whitespace-normal break-words rounded-md px-1 py-1 text-xs sm:px-2 font-semibold ${colors[state]}`}>{labels[state]}</span>;

export const AttendancePage = ({ admin = false }: { admin?: boolean }) => {
  const today = vietnamDateKey();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [staffId, setStaffId] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState("");
  const [rejecting, setRejecting] = useState<AttendanceShift | null>(null);
  const [reason, setReason] = useState("");
  const client = useQueryClient();
  const [year, monthNumber] = month.split("-").map(Number);
  const query = useQuery({ queryKey: ["attendance", admin, month, staffId, status], refetchInterval: 30_000, queryFn: async () => (await api.get<{ data: AttendanceShift[] }>("/attendance", { params: { year, month: monthNumber, staffId: staffId || undefined, status: status || undefined } })).data.data });
  const staff = useQuery({ queryKey: ["attendance-staff"], enabled: admin, queryFn: async () => (await api.get<{ data: User[] }>("/users?role=STAFF")).data.data });
  const mutation = useMutation({ mutationFn: async (input: { id: string; status?: "APPROVED" | "REJECTED"; reason?: string }) => api.post(`/attendance/${input.id}/${admin ? "review" : "submit"}`, admin ? { status: input.status, reason: input.reason } : {}), onSuccess: async () => { setRejecting(null); setReason(""); await client.invalidateQueries({ queryKey: ["attendance"] }); } });
  const move = (amount: number) => { const date = new Date(Date.UTC(year!, monthNumber! - 1 + amount, 1)); if (date.getUTCFullYear() >= 2000 && date.getUTCFullYear() <= 2100) setMonth(`${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`); setSelected(""); };
  const shifts = query.data || [];
  const visible = selected && !admin ? shifts.filter((item) => vietnamDateKey(item.startTime) === selected) : shifts;
  const days = new Date(Date.UTC(year!, monthNumber!, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year!, monthNumber! - 1, 1)).getUTCDay() + 6) % 7;
  return <div className="space-y-5"><div><h2 className="text-2xl font-bold">{admin ? "Quản lý chấm công" : "Lịch chấm công"}</h2><p className="mt-1 text-sm text-slate-500">Ngày làm việc tính theo giờ Việt Nam. {admin ? "Xác nhận từng yêu cầu hoặc xác nhận trực tiếp ca đã đến ngày làm." : "Gửi yêu cầu vào đúng ngày được phân công, không cần đủ 8 giờ hoặc check-out."}</p></div>
    <div className="flex flex-wrap items-center gap-3"><Button variant="secondary" onClick={() => move(-1)}>Tháng trước</Button><input aria-label="Tháng và năm" type="month" min="2000-01" max="2100-12" className="form-control w-auto" value={month} onChange={(event) => { if (/^(20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(event.target.value)) { setMonth(event.target.value); setSelected(""); } }} /><Button variant="secondary" onClick={() => move(1)}>Tháng sau</Button>{admin && <><select aria-label="Nhân viên" className="form-control w-auto" value={staffId} onChange={(event) => setStaffId(event.target.value)}><option value="">Tất cả nhân viên</option>{staff.data?.map((item) => <option key={item.id} value={item.id}>{item.fullName}</option>)}</select><select aria-label="Trạng thái chấm công" className="form-control w-auto" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Tất cả trạng thái</option>{Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></>}</div>
    {staff.isError && <ErrorState message={errorMessage(staff.error)} />}{mutation.isError && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{errorMessage(mutation.error)}</p>}
    {query.isLoading ? <LoadingState /> : query.isError ? <ErrorState message={errorMessage(query.error)} /> : <>
      {!admin && <Card><CardContent><div className="grid grid-cols-7 gap-1 text-center text-xs sm:gap-2">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => <b key={day} className="py-2">{day}</b>)}{Array.from({ length: offset }, (_, index) => <div key={`blank-${index}`} />)}{Array.from({ length: days }, (_, index) => {
        const day = `${month}-${String(index + 1).padStart(2, "0")}`;
        const assigned = shifts.filter((item) => vietnamDateKey(item.startTime) === day);
        return <button key={day} aria-label={`Ngày ${index + 1}, ${assigned.length} ca`} aria-pressed={selected === day} onClick={() => setSelected(selected === day ? "" : day)} className={`min-h-24 rounded-md border p-1 text-left sm:p-2 ${selected === day ? "border-primary-600 bg-primary-50" : "border-slate-200"}`}><b className={day === today ? "text-primary-700 underline" : ""}>{index + 1}</b><div className="mt-1 space-y-1">{assigned.map((item) => <div key={item.id} className="overflow-hidden"><Badge state={item.attendance?.status || "NONE"} /></div>)}</div></button>;
      })}</div></CardContent></Card>}
      {!visible.length ? <EmptyState message="Không có ca làm việc phù hợp." /> : <Card><CardContent className="overflow-x-auto p-0"><table className="data-table"><thead><tr>{admin && <th>Nhân viên</th>}<th>Ca làm việc</th><th>Ngày, giờ</th><th>Trạng thái</th><th>Kết quả duyệt</th><th>Thao tác</th></tr></thead><tbody>{visible.map((item) => {
        const state = item.attendance?.status || "NONE";
        const day = vietnamDateKey(item.startTime);
        const active = !["CANCELLED", "REJECTED"].includes(item.status) && !["CANCELLED", "REJECTED"].includes(item.contract.status);
        const eligible = active && (admin ? day <= today && ["NONE", "PENDING"].includes(state) : day === today && state === "NONE");
        return <tr key={item.id}>{admin && <td>{item.staff.fullName}</td>}<td><b>{item.title}</b><div className="text-xs text-slate-500">{item.contract.contractCode}{!active && " · Ca đã hủy/từ chối"}</div></td><td>{formatDateTime(item.startTime)}<div className="text-xs text-slate-500">Đến {formatDateTime(item.endTime)}</div></td><td><Badge state={state} /></td><td>{item.attendance?.rejectionReason && <p className="max-w-xs whitespace-pre-wrap break-words text-red-700">{item.attendance.rejectionReason}</p>}{item.attendance?.reviewer?.fullName}{item.attendance?.reviewedAt && <div className="text-xs text-slate-500">{formatDateTime(item.attendance.reviewedAt)}</div>}</td><td><div className="flex flex-wrap gap-2">{eligible && <Button size="sm" disabled={mutation.isPending} onClick={() => mutation.mutate({ id: item.id, status: admin ? "APPROVED" : undefined })}>{admin ? "Xác nhận" : "Chấm công"}</Button>}{admin && eligible && state === "PENDING" && <Button size="sm" variant="danger" disabled={mutation.isPending} onClick={() => { mutation.reset(); setRejecting(item); setReason(""); }}>Từ chối</Button>}</div></td></tr>;
      })}</tbody></table></CardContent></Card>}
    </>}
    {rejecting && <Card><CardContent><form className="space-y-3" onSubmit={(event) => { event.preventDefault(); mutation.mutate({ id: rejecting.id, status: "REJECTED", reason }); }}><h3 className="font-bold">Từ chối ca {rejecting.title} · {rejecting.staff.fullName}</h3><label className="block"><span className="field-label">Lý do từ chối (bắt buộc)</span><textarea required maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} className="form-control min-h-24" /></label><div className="flex gap-2"><Button variant="danger" disabled={!reason.trim() || mutation.isPending}>Xác nhận từ chối</Button><Button type="button" variant="ghost" onClick={() => setRejecting(null)}>Hủy</Button></div></form></CardContent></Card>}
  </div>;
};
