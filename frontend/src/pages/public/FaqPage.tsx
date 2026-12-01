import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronDown, HelpCircle, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { api, errorMessage } from "@/lib/api";
import { ErrorState, LoadingState } from "@/components/common/AsyncState";

interface Faq { id: string; question: string; answer: string }
const normalizeSearch = (text: string) => text.trim().toLocaleLowerCase("vi-VN").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

export const FaqPage = () => {
  const [search, setSearch] = useState("");
  const location = useLocation();
  const contactPath = location.pathname.startsWith("/customer/") ? "/customer/contact" : "/contact";
  const query = useQuery({ queryKey: ["website-faqs"], queryFn: async () => (await api.get<{ data: Faq[] }>("/faqs")).data.data });
  const normalized = normalizeSearch(search);
  const filtered = useMemo(() => (query.data || []).filter(item => normalizeSearch(`${item.question} ${item.answer}`).includes(normalized)), [query.data, normalized]);
  const popular = query.data?.slice(0, 4) || [];
  return <div>
    <section className="bg-primary-900 py-16 text-white sm:py-20">
      <div className="page-container grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
        <div><p className="flex items-center gap-2 text-sm font-semibold uppercase text-champagne-300"><HelpCircle className="h-4 w-4" />Trung tâm giải đáp</p><h1 className="mt-3 max-w-3xl font-display text-4xl font-bold sm:text-5xl">Câu hỏi thường gặp</h1><p className="mt-4 max-w-2xl text-base leading-7 text-primary-100">Những điều bạn cần biết để chọn gói cưới, chuẩn bị thực đơn, ký hợp đồng và thanh toán.</p></div>
        <div className="rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur">
          <label className="relative block"><span className="sr-only">Tìm câu hỏi</span><Search className="absolute left-3 top-3 h-5 w-5 text-primary-100" /><input value={search} onChange={event => setSearch(event.target.value)} disabled={query.isLoading || !query.data?.length} placeholder="Ví dụ: thực đơn, đặt cọc, tiền mặt…" className="h-11 w-full rounded-md border border-white/20 bg-white/10 pl-10 pr-3 text-sm text-white placeholder:text-primary-100 outline-none focus:border-champagne-300 disabled:opacity-60" /></label>
          {!query.isLoading && !query.isError && Boolean(query.data?.length) && <p className="mt-3 text-xs text-primary-100">{filtered.length} {normalized ? "câu hỏi phù hợp" : "câu hỏi thường gặp"}</p>}
        </div>
      </div>
    </section>
    <section className="page-container py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
        <aside className="self-start rounded-lg border border-primary-100 bg-primary-50 p-5">
          {popular.length > 0 && <><p className="text-xs font-semibold uppercase tracking-wide text-primary-700">Tra cứu nhanh</p><div className="mt-4 space-y-3">{popular.map(item => <button type="button" key={item.id} onClick={() => setSearch(item.question)} className="block text-left text-sm font-medium leading-5 text-slate-700 transition hover:text-primary-700">{item.question}</button>)}</div></>}
          <div className={popular.length ? "mt-6 border-t border-primary-100 pt-5" : ""}><p className="text-sm font-semibold text-ink">Bạn cần tư vấn thêm?</p><p className="mt-2 text-xs leading-5 text-slate-500">Chia sẻ ngày cưới, số khách và mong muốn của bạn để được tư vấn phù hợp.</p><Link to={contactPath} className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary-700">Liên hệ Green Wedding <ArrowRight className="h-4 w-4" /></Link></div>
        </aside>
        <div>{query.isLoading ? <LoadingState /> : query.isError ? <ErrorState message={errorMessage(query.error)} /> : filtered.length ? <div className="space-y-3">{filtered.map((item, index) => <details key={item.id} open={Boolean(normalized) && index === 0} className="group rounded-lg border border-slate-200 bg-white transition hover:border-primary-200 hover:shadow-sm"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink"><span>{item.question}</span><ChevronDown className="h-5 w-5 shrink-0 text-primary-600 transition group-open:rotate-180" /></summary><div className="whitespace-pre-line border-t border-slate-100 px-5 py-4 text-sm leading-7 text-slate-600">{item.answer}</div></details>)}</div> : <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center"><p className="font-semibold text-ink">{normalized ? "Chưa tìm thấy câu hỏi phù hợp" : "Bạn cần hỗ trợ về tiệc cưới?"}</p><p className="mt-2 text-sm leading-6 text-slate-500">{normalized ? "Thử từ khóa ngắn hơn hoặc liên hệ để được giải đáp trực tiếp." : "Đội ngũ Green Wedding sẵn sàng giải đáp về gói cưới, thực đơn và đặt tiệc."}</p>{normalized ? <button type="button" className="mt-3 text-sm font-semibold text-primary-700" onClick={() => setSearch("")}>Xem tất cả câu hỏi</button> : <Link to={contactPath} className="mt-3 inline-block text-sm font-semibold text-primary-700">Liên hệ tư vấn</Link>}</div>}</div>
      </div>
    </section>
  </div>;
};
