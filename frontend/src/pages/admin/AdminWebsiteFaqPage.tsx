import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingState, ErrorState, EmptyState } from "@/components/common/AsyncState";

interface WebsiteFaq { id: string; question: string; answer: string; isActive: boolean; sortOrder: number }
export const AdminWebsiteFaqPage = () => {
  const client = useQueryClient(); const [editing, setEditing] = useState<WebsiteFaq | null>(null); const [show, setShow] = useState(false); const [message, setMessage] = useState("");
  const query = useQuery({ queryKey: ["admin-website-faqs"], queryFn: async () => (await api.get<{ data: WebsiteFaq[] }>("/faqs/admin/all")).data.data });
  const invalidate = () => { client.invalidateQueries({ queryKey: ["admin-website-faqs"] }); client.invalidateQueries({ queryKey: ["website-faqs"] }); };
  const save = useMutation({ mutationFn: (body: unknown) => editing ? api.patch(`/faqs/${editing.id}`, body) : api.post("/faqs", body), onSuccess: () => { invalidate(); setShow(false); setEditing(null); setMessage("Đã lưu câu hỏi."); }, onError: error => setMessage(errorMessage(error)) });
  const toggle = useMutation({ mutationFn: (item: WebsiteFaq) => api.patch(`/faqs/${item.id}`, { isActive: !item.isActive }), onSuccess: invalidate, onError: error => setMessage(errorMessage(error)) });
  const open = (item: WebsiteFaq | null) => { setEditing(item); setShow(true); setMessage(""); };
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); save.mutate({ question: form.get("question"), answer: form.get("answer"), sortOrder: Number(form.get("sortOrder")), isActive: form.get("isActive") === "on" }); };
  return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-2xl font-bold">Câu hỏi thường gặp</h2><p className="mt-1 text-sm text-slate-500">Quản lý câu hỏi và câu trả lời hiển thị trên trang khách hàng.</p></div><Button onClick={() => open(null)}>Thêm câu hỏi</Button></div>
    {message && <p role="status" className="text-sm text-primary-700">{message}</p>}
    {show && <Card><CardContent><div className="mb-4 flex justify-between"><h3 className="font-bold">{editing ? "Sửa câu hỏi" : "Thêm câu hỏi"}</h3><Button type="button" variant="ghost" onClick={() => setShow(false)}>Đóng</Button></div><form key={editing?.id || "new"} onSubmit={submit} className="space-y-4"><label className="block text-sm">Câu hỏi<input required minLength={5} maxLength={500} name="question" defaultValue={editing?.question} className="form-control mt-1" /></label><label className="block text-sm">Câu trả lời<textarea required minLength={5} maxLength={6000} name="answer" defaultValue={editing?.answer} className="form-control mt-1 min-h-32" /></label><label className="block text-sm">Thứ tự hiển thị<input required name="sortOrder" type="number" min={0} step={1} defaultValue={editing?.sortOrder ?? query.data?.length ?? 0} className="form-control mt-1" /></label><label className="flex items-center gap-2 text-sm"><input name="isActive" type="checkbox" defaultChecked={editing?.isActive ?? true} />Hiển thị trên trang khách</label><Button disabled={save.isPending}>Lưu câu hỏi</Button></form></CardContent></Card>}
    {query.isLoading ? <LoadingState /> : query.isError ? <ErrorState message={errorMessage(query.error)} /> : !query.data?.length ? <EmptyState message="Chưa có câu hỏi thường gặp." /> : <div className="space-y-3">{query.data.map(item => <Card key={item.id} className={item.isActive ? "" : "opacity-60"}><CardContent><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{item.question}</h3><p className="mt-1 text-xs text-slate-500">{item.isActive ? "Đang hiển thị" : "Đã ẩn"} · Thứ tự {item.sortOrder}</p></div><div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => open(item)}>Sửa</Button><Button variant="ghost" size="sm" disabled={toggle.isPending} onClick={() => toggle.mutate(item)}>{item.isActive ? "Ẩn" : "Hiển thị"}</Button></div></div><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{item.answer}</p></CardContent></Card>)}</div>}
  </div>;
};
