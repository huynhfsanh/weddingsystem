import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingState, ErrorState } from "@/components/common/AsyncState";
interface Faq { id: string; question: string; answer: string; keywords: string; isActive: boolean; source?: string | null; approvedAt?: string | null; effectiveFrom?: string | null; effectiveUntil?: string | null }
export const AdminChatbotKnowledgePage = () => {
  const client = useQueryClient();
  const [editing, setEditing] = useState<Faq | null>(null);
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const query = useQuery({ queryKey: ["chatbot-knowledge"], queryFn: async () => (await api.get<{ data: Faq[] }>("/chatbot/faqs/admin/all")).data.data });
  const invalidate = () => { client.invalidateQueries({ queryKey: ["chatbot-knowledge"] }); };
  const save = useMutation({ mutationFn: (body: unknown) => editing ? api.patch(`/chatbot/faqs/${editing.id}`, body) : api.post("/chatbot/faqs", body), onSuccess: () => { invalidate(); setEditing(null); setShow(false); setMessage(""); }, onError: (reason) => setMessage(errorMessage(reason)) });
  const toggle = useMutation({ mutationFn: ({ id, isActive }: Faq) => api.patch(`/chatbot/faqs/${id}`, { isActive: !isActive }), onSuccess: invalidate, onError: (reason) => setMessage(errorMessage(reason)) });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget));
    save.mutate({ question: data.question, answer: data.answer, keywords: data.keywords, source: data.source || null, effectiveFrom: data.effectiveFrom ? new Date(String(data.effectiveFrom)).toISOString() : null, effectiveUntil: data.effectiveUntil ? new Date(String(data.effectiveUntil)).toISOString() : null, approved: data.approved === "on", isActive: data.isActive === "on" });
  };
  const localDateTime = (value?: string | null) => value ? new Date(new Date(value).getTime() - new Date(value).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
  const open = (item: Faq | null) => { setEditing(item); setShow(true); setMessage(""); };
  return <div>
    <div className="flex items-start justify-between gap-3"><div><h2 className="text-2xl font-bold">Kiến thức chatbot</h2><p className="mt-1 text-sm text-slate-500">Chatbot chỉ đọc nội dung đang dùng, đã duyệt, có nguồn và còn hiệu lực.</p></div><Button onClick={() => open(null)}>Thêm câu hỏi</Button></div>
    {message && <p role="alert" className="mt-3 text-sm text-red-600">{message}</p>}
    {show && <Card className="mt-6"><CardContent><div className="mb-4 flex justify-between"><h3 className="font-bold">{editing ? "Sửa kiến thức" : "Thêm kiến thức"}</h3><Button variant="ghost" onClick={() => setShow(false)}>Đóng</Button></div>
      <form key={editing?.id ?? "new"} onSubmit={submit} className="grid gap-3">
        <label className="text-sm">Câu hỏi<input required minLength={5} maxLength={500} name="question" defaultValue={editing?.question} className="form-control mt-1" /></label>
        <label className="text-sm">Nội dung được phép tư vấn<textarea required minLength={5} maxLength={6000} name="answer" defaultValue={editing?.answer} className="form-control mt-1 min-h-28" /></label>
        <label className="text-sm">Từ khóa, phân cách bằng dấu phẩy<input required minLength={2} maxLength={1000} name="keywords" defaultValue={editing?.keywords} className="form-control mt-1" /></label>
        <label className="text-sm">Nguồn nội dung (văn bản hoặc đường dẫn)<input name="source" maxLength={500} defaultValue={editing?.source ?? ""} className="form-control mt-1" /></label>
        <div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">Hiệu lực từ<input type="datetime-local" name="effectiveFrom" defaultValue={localDateTime(editing?.effectiveFrom)} className="form-control mt-1" /></label><label className="text-sm">Hết hiệu lực (có thể bỏ trống)<input type="datetime-local" name="effectiveUntil" defaultValue={localDateTime(editing?.effectiveUntil)} className="form-control mt-1" /></label></div>
        <label className="text-sm"><input type="checkbox" name="isActive" defaultChecked={editing?.isActive ?? true} className="mr-2" />Đang sử dụng</label>
        <label className="text-sm"><input type="checkbox" name="approved" defaultChecked={Boolean(editing?.approvedAt)} className="mr-2" />Tôi đã kiểm tra và phê duyệt nội dung này</label>
        <p className="text-xs text-slate-500">Duyệt cần có nguồn và ngày bắt đầu. Nội dung cũ chưa duyệt sẽ được giữ lại để kiểm tra; chatbot chưa dùng nội dung đó.</p>
        <Button className="w-fit" disabled={save.isPending}>Lưu kiến thức</Button>
      </form>
    </CardContent></Card>}
    <div className="mt-6 space-y-3">{query.isLoading ? <LoadingState /> : query.isError ? <ErrorState message={errorMessage(query.error)} /> : query.data?.map((item) => <Card key={item.id} className={!item.isActive ? "opacity-60" : ""}><CardContent><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{item.question}</h3><p className="mt-1 text-xs text-primary-700">{item.isActive ? "Đang sử dụng" : "Đã ẩn"} · {item.approvedAt ? "Đã duyệt" : "Chưa duyệt"}{item.effectiveFrom ? ` · Từ ${new Date(item.effectiveFrom).toLocaleString("vi-VN")}` : ""}{item.effectiveUntil ? ` · Đến ${new Date(item.effectiveUntil).toLocaleString("vi-VN")}` : ""}</p></div><div className="flex gap-2"><Button size="sm" variant="ghost" onClick={() => open(item)}>Sửa</Button><Button size="sm" variant="ghost" disabled={toggle.isPending} onClick={() => toggle.mutate(item)}>{item.isActive ? "Ẩn" : "Khôi phục"}</Button></div></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.answer}</p><p className="mt-3 text-xs text-slate-500">Nguồn: {item.source || "Chưa bổ sung"} · Từ khóa: {item.keywords}</p></CardContent></Card>)}</div>
  </div>;
};
