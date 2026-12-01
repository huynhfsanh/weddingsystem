import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, LoaderCircle, RefreshCw, Send, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { api, errorMessage } from "@/lib/api";
import { assetUrl } from "@/lib/utils";
import { useAuth } from "@/features/auth/AuthContext";
import { RobotMascot } from "@/components/brand/RobotMascot";
import { Button } from "@/components/ui/button";

interface ChatMedia { url: string; title: string; altText: string }
interface ChatMessage { id: string; role: "USER" | "ASSISTANT"; content: string; clientRequestId?: string; media?: ChatMedia[] }
interface ChatConversation { id: string; title: string; messages: ChatMessage[] }
interface SendRequest { userId: string; conversationId: string; message: string; requestId: string }

export const FloatingChatbot = () => {
  const { user } = useAuth();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<{ userId: string; id: string }>();
  const conversationId = scope?.userId === user?.id ? scope?.id : undefined;
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [outgoing, setOutgoing] = useState<SendRequest>();
  const [failed, setFailed] = useState<SendRequest>();
  const bottom = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const creating = useRef(false);
  const currentUser = useRef(user?.id);
  currentUser.current = user?.id;
  const conversations = useQuery({
    queryKey: ["floating-conversations", user?.id], enabled: open && Boolean(user),
    queryFn: async () => (await api.get<{ data: ChatConversation[] }>("/chatbot/conversations")).data.data,
  });
  const conversation = useQuery({
    queryKey: ["floating-conversation", user?.id, conversationId], enabled: open && Boolean(user) && Boolean(conversationId),
    queryFn: async () => (await api.get<{ data: ChatConversation }>(`/chatbot/conversations/${conversationId}`)).data.data,
  });
  const create = useMutation({
    mutationFn: async (userId: string) => ({ userId, data: (await api.post<{ data: ChatConversation }>("/chatbot/conversations", {})).data.data }),
    onSuccess: ({ userId, data }) => { if (currentUser.current !== userId) return; setScope({ userId, id: data.id }); setError(""); setNotice(""); setFailed(undefined); client.invalidateQueries({ queryKey: ["floating-conversations", userId] }); },
    onError: (reason) => setError(errorMessage(reason)),
    onSettled: () => { creating.current = false; },
  });
  const newConversation = () => { if (user && !creating.current && !sending.current) { creating.current = true; create.mutate(user.id); } };
  const send = useMutation({
    mutationFn: async (request: SendRequest) => (await api.post<{ data: ChatMessage & { notice?: string } }>(`/chatbot/conversations/${request.conversationId}/messages`, { message: request.message, requestId: request.requestId }, { timeout: 25000 })).data.data,
    onMutate: (request) => { sending.current = true; setOutgoing(request); setError(""); setNotice(""); setFailed(undefined); },
    onSuccess: (answer, request) => { if (currentUser.current !== request.userId) return; setNotice(answer.notice ?? ""); setOutgoing(undefined); setFailed(undefined); client.invalidateQueries({ queryKey: ["floating-conversation", request.userId, request.conversationId] }); client.invalidateQueries({ queryKey: ["floating-conversations", request.userId] }); },
    onError: (reason, request) => { if (currentUser.current === request.userId) { setError(errorMessage(reason)); setFailed(request); } },
    onSettled: () => { sending.current = false; },
  });
  const remove = useMutation({
    mutationFn: async () => { await api.delete(`/chatbot/conversations/${conversationId}`); },
    onSuccess: () => { client.setQueryData<ChatConversation[]>(["floating-conversations", user?.id], (items) => items?.filter((item) => item.id !== conversationId)); setScope(undefined); setDraft(""); setError(""); setNotice(""); setOutgoing(undefined); setFailed(undefined); client.removeQueries({ queryKey: ["floating-conversation", user?.id, conversationId] }); client.invalidateQueries({ queryKey: ["floating-conversations", user?.id] }); },
    onError: (reason) => setError(errorMessage(reason)),
  });
  useEffect(() => { setScope(undefined); setDraft(""); setError(""); setNotice(""); setOutgoing(undefined); setFailed(undefined); }, [user?.id]);
  useEffect(() => {
    if (!open || !user || conversationId || !conversations.isSuccess || remove.isPending) return;
    if (conversations.data.length) setScope({ userId: user.id, id: conversations.data[0]!.id });
    else if (!creating.current && !create.isError) newConversation();
  }, [open, user?.id, conversationId, conversations.isSuccess, conversations.data, remove.isPending]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [conversation.data?.messages.length, outgoing, open]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = draft.trim();
    if (message && user && conversationId && !sending.current && !send.isPending && !failed) { sending.current = true; send.mutate({ userId: user.id, conversationId, message, requestId: crypto.randomUUID() }); setDraft(""); }
  };
  const switchConversation = (id: string) => { if (user) { setScope({ userId: user.id, id }); setError(""); setNotice(""); setOutgoing(undefined); setFailed(undefined); setDraft(""); } };
  const isCustomer = user?.role?.code === "CUSTOMER";
  return <>
    {open && <section aria-label="Khung trò chuyện Green Wedding" className="fixed bottom-28 right-3 z-50 flex h-[min(620px,calc(100svh-9rem))] w-[min(430px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl sm:bottom-32 sm:right-6">
      <header className="flex min-h-16 items-center gap-3 border-b border-primary-100 bg-primary-900 px-4 text-white">
        <RobotMascot size="md" active />
        <div className="min-w-0"><h2 className="truncate text-sm font-bold">Trợ lý Green Wedding</h2><p className="truncate text-[11px] text-primary-100">Cùng bạn chuẩn bị ngày vui</p></div>
        <div className="ml-auto flex gap-1">{user && <Button size="icon" variant="ghost" disabled={send.isPending || create.isPending || remove.isPending} className="text-white hover:bg-white/10 hover:text-white" title="Cuộc trò chuyện mới" onClick={newConversation}><RefreshCw className="h-4 w-4" /></Button>}<Button size="icon" variant="ghost" className="text-white hover:bg-white/10 hover:text-white" title="Đóng" onClick={() => setOpen(false)}><X className="h-4 w-4" /></Button></div>
      </header>
      {!user ? <div className="grid flex-1 place-items-center p-6 text-center"><div><RobotMascot size="lg" className="mx-auto" /><h3 className="mt-4 font-bold text-ink">Bắt đầu tư vấn ngày cưới</h3><p className="mt-2 text-sm leading-6 text-slate-500">Đăng nhập để tư vấn và tra cứu hợp đồng của riêng bạn.</p><Button asChild className="mt-5"><Link to="/login" onClick={() => setOpen(false)}>Đăng nhập để trò chuyện</Link></Button></div></div> : <>
        <div className="flex items-center gap-2 border-b px-3 py-2"><select aria-label="Chọn hội thoại" value={conversationId ?? ""} disabled={send.isPending || remove.isPending || create.isPending} onChange={(event) => switchConversation(event.target.value)} className="min-w-0 flex-1 rounded border border-slate-200 p-1 text-xs"><option value="" disabled>Chọn hội thoại</option>{conversations.data?.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select><Button size="icon" variant="ghost" title="Xóa hội thoại" aria-label="Xóa hội thoại" disabled={!conversationId || send.isPending || remove.isPending} onClick={() => { if (window.confirm("Xóa hội thoại và các tin nhắn của bạn?")) remove.mutate(); }}><Trash2 className="h-4 w-4" /></Button></div>
        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3" aria-live="polite" aria-busy={send.isPending}>
          {conversation.isLoading || create.isPending ? <p className="text-center text-sm text-slate-500">Đang mở hội thoại...</p> : conversation.isError || conversations.isError ? <p role="alert" className="text-sm text-red-600">{errorMessage(conversation.error ?? conversations.error)}</p> : conversation.data?.messages.length ? conversation.data.messages.map((message) => <div key={message.id} className={`flex ${message.role === "USER" ? "justify-end" : "justify-start"}`}><div className={`max-w-[92%] rounded-lg px-3 py-2 text-sm leading-6 ${message.role === "USER" ? "bg-primary-700 text-white" : "border border-slate-200 bg-white text-slate-700"}`}><p className="whitespace-pre-wrap">{message.content}</p>{message.media?.length ? <div className="mt-2 grid grid-cols-2 gap-1.5">{message.media.slice(0, 4).map((media) => <a key={media.url} href={assetUrl(media.url)} target="_blank" rel="noreferrer" className="overflow-hidden rounded border bg-white"><img src={assetUrl(media.url)} alt={media.altText} loading="lazy" className="aspect-square w-full object-cover" /><span className="flex items-center gap-1 p-1.5 text-[10px] text-slate-600">{media.title}<ExternalLink className="ml-auto h-3 w-3 shrink-0" /></span></a>)}</div> : null}</div></div>) : <p className="p-5 text-center text-sm text-slate-500">Hãy chia sẻ ngân sách, số bàn và phong cách bạn mong muốn.</p>}
          {outgoing && outgoing.userId === user.id && !conversation.data?.messages.some((m) => m.clientRequestId === outgoing.requestId && m.role === "USER") && <p className="ml-auto max-w-[88%] whitespace-pre-wrap rounded-lg bg-primary-700 px-3 py-2 text-sm text-white">{outgoing.message}</p>}
          {send.isPending && <p role="status" className="flex items-center gap-2 text-xs text-primary-700"><LoaderCircle className="h-4 w-4 animate-spin" />Trợ lý đang trả lời...</p>}
          {notice && <p role="status" className="rounded bg-amber-50 p-2 text-xs text-amber-800">{notice}</p>}
          <div ref={bottom} />
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 border-t px-3 py-2 text-xs text-primary-700"><Link to={isCustomer ? "/customer/packages" : "/packages"} onClick={() => setOpen(false)}>Gói cưới</Link>{isCustomer && <><Link to="/customer/contracts/new" onClick={() => setOpen(false)}>Chọn thực đơn</Link><Link to="/customer/contracts" onClick={() => setOpen(false)}>Hợp đồng</Link></>}<Link to={isCustomer ? "/customer/contact" : "/contact"} onClick={() => setOpen(false)}>Liên hệ nhân viên</Link></div>
        <form onSubmit={submit} className="border-t bg-white p-3"><div className="flex gap-2"><input name="message" aria-label="Câu hỏi cho trợ lý" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} className="form-control" autoComplete="off" placeholder="Nhập câu hỏi..." disabled={!conversationId || send.isPending || Boolean(failed)} /><Button size="icon" aria-label="Gửi" disabled={!conversationId || send.isPending || Boolean(failed) || !draft.trim()}><Send className="h-4 w-4" /></Button></div>{error && <div role="alert" className="mt-2 text-xs text-red-600"><p>{error}</p>{failed ? <Button type="button" variant="ghost" size="sm" disabled={send.isPending} onClick={() => { if (!sending.current) { sending.current = true; send.mutate(failed); } }}>Gửi lại câu hỏi</Button> : create.isError ? <Button type="button" variant="ghost" size="sm" onClick={newConversation}>Thử mở hội thoại lại</Button> : null}</div>}<p className="mt-2 text-[10px] text-slate-400">Ngữ cảnh: tối đa 40 tin trong 30 ngày. Bạn có thể xóa hội thoại.</p></form>
      </>}
    </section>}
    <button type="button" aria-label={open ? "Đóng trợ lý Green Wedding" : "Mở trợ lý Green Wedding"} aria-expanded={open} onClick={() => setOpen((value) => !value)} className="fixed bottom-3 right-3 z-[51] rounded-full focus-visible:outline focus-visible:outline-4 focus-visible:outline-primary-200 sm:bottom-4 sm:right-5"><RobotMascot size="floating" active={open} /></button>
  </>;
};
