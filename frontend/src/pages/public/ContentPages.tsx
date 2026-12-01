import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Mail, MapPin, Phone } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { ErrorState, LoadingState } from "@/components/common/AsyncState";

export const AboutPage = () => <div>
  <section className="bg-primary-900 py-20 text-white"><div className="page-container max-w-3xl"><p className="text-sm font-semibold uppercase text-champagne-300">Về Green Wedding</p><h1 className="mt-3 font-display text-4xl font-bold">Một đội ngũ, một quy trình, một ngày vui trọn vẹn</h1><p className="mt-5 leading-7 text-primary-100">Green Wedding tổ chức tiệc cưới tại gia và lưu động tại Điện Bàn Bắc, Đà Nẵng, kết hợp kinh nghiệm hiện trường với hệ thống theo dõi minh bạch.</p></div></section>
  <section className="page-container grid gap-8 py-16 md:grid-cols-3">{[["Tận tâm", "Mỗi hợp đồng có người phụ trách và lịch điều phối rõ ràng."], ["Minh bạch", "Chi phí, thanh toán và trạng thái đều được cập nhật trong tài khoản."], ["Có trách nhiệm", "Ảnh trước, ảnh sau và nghiệm thu giúp chất lượng được kiểm chứng."]].map(([title, text]) => <div key={title} className="border-l-2 border-champagne-500 pl-5"><h2 className="font-display text-2xl font-bold">{title}</h2><p className="mt-3 leading-7 text-slate-600">{text}</p></div>)}</section>
</div>;

export { FaqPage } from "./FaqPage";

export const ContactPage = () => {
  const [result, setResult] = useState("");
  const mutation = useMutation({ mutationFn: (body: unknown) => api.post("/support-requests", body), onSuccess: () => setResult("Yêu cầu đã được ghi nhận. Green Wedding sẽ liên hệ với bạn sớm."), onError: (reason) => setResult(errorMessage(reason)) });
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; mutation.mutate(Object.fromEntries(new FormData(form)), { onSuccess: () => form.reset() }); };
  return <div className="page-container grid gap-12 py-14 lg:grid-cols-2"><div><p className="text-sm font-semibold uppercase text-primary-600">Liên hệ Green Wedding</p><h1 className="mt-2 font-display text-4xl font-bold">Cùng bắt đầu kế hoạch ngày vui</h1><p className="mt-4 max-w-xl leading-7 text-slate-600">Gửi thông tin cơ bản hoặc gọi trực tiếp cho chúng tôi. Với yêu cầu đặt tiệc, hãy đăng ký tài khoản để kiểm tra lịch và tạo hợp đồng.</p><div className="mt-8 space-y-4 text-sm"><div className="flex items-center gap-3"><Phone className="h-5 w-5 text-primary-700" />0799392717</div><div className="flex items-center gap-3"><Mail className="h-5 w-5 text-primary-700" />huynhsanh2k4@gmail.com</div><div className="flex items-center gap-3"><MapPin className="h-5 w-5 text-primary-700" />Điện Bàn Bắc, Đà Nẵng</div></div></div><form className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm" onSubmit={submit}><div className="grid gap-4"><label><span className="field-label">Họ và tên</span><input required name="name" className="form-control" /></label><label><span className="field-label">Email</span><input required name="email" type="email" className="form-control" /></label><label><span className="field-label">Số điện thoại</span><input name="phone" className="form-control" /></label><label><span className="field-label">Nội dung</span><textarea required minLength={10} name="message" className="min-h-32 w-full rounded-md border border-slate-200 p-3 text-sm" /></label>{result && <p className={`text-sm ${mutation.isError ? "text-red-700" : "text-emerald-700"}`}>{result}</p>}<button disabled={mutation.isPending} className="h-11 rounded-md bg-primary-600 font-semibold text-white hover:bg-primary-700 disabled:opacity-50">{mutation.isPending ? "Đang gửi..." : "Gửi yêu cầu"}</button></div></form></div>;
};
