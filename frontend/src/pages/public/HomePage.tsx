import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarCheck, CheckCircle2, MapPin, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { api, errorMessage } from "@/lib/api";
import { contentAssetUrl } from "@/lib/utils";
import { useAuth } from "@/features/auth/AuthContext";
import type { MenuCombo, WeddingPackage } from "@/types";
import { Button } from "@/components/ui/button";
import { PackageCard } from "@/components/common/PackageCard";
import { ErrorState, LoadingState } from "@/components/common/AsyncState";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { InteractiveRingsImage } from "@/components/media/InteractiveRingsImage";

type SiteContentValue = { key: string; value: string; type: string };

const showcaseDefaults = [
  { eyebrow: "Không gian dựng thực tế", title: "Rạp cưới được chăm chút từ khung đầu tiên", text: "Từ mái che, sân khấu đến bàn tiệc, đội ngũ Green Wedding dựng không gian theo địa điểm và phong cách bạn chọn.", source: "/media/wedding-tent.mp4", tone: "light" as const },
  { eyebrow: "Nhịp sống ngày vui", title: "Từng khoảnh khắc đều có người đồng hành", text: "Đội ngũ điều phối theo sát chương trình, hỗ trợ đón khách và giữ cho ngày cưới diễn ra trọn vẹn.", source: "/media/wedding-moments.mp4", tone: "soft" as const },
  { eyebrow: "Phong cách cô dâu", title: "Chi tiết làm nên dấu ấn riêng", text: "Không gian, trang phục và thực đơn được chọn theo câu chuyện của hai bạn, không theo một khuôn mẫu có sẵn.", source: "/media/wedding-dress.mp4", tone: "dark" as const },
];

const defaultSteps = [
  { icon: Sparkles, title: "Chọn phong cách", text: "Khám phá gói cưới và tùy biến theo ngân sách." },
  { icon: CalendarCheck, title: "Chốt ngày, địa điểm", text: "Kiểm tra lịch và lưu vị trí tổ chức rõ ràng." },
  { icon: ShieldCheck, title: "Ký và đặt cọc", text: "Hợp đồng điện tử, thanh toán payOS và chi phí minh bạch." },
  { icon: Users, title: "Tận tâm thực hiện", text: "Đội ngũ được điều phối, check-in và nghiệm thu đầy đủ." },
];

export const HomePage = () => {
  const { user } = useAuth();
  const packages = useQuery({ queryKey: ["packages", "featured"], queryFn: async () => (await api.get<{ data: WeddingPackage[] }>("/packages?featured=true")).data.data });
  const menus = useQuery({ queryKey: ["menu-combos", "home"], queryFn: async () => (await api.get<{ data: MenuCombo[] }>("/menu-combos")).data.data });
  const contentQuery = useQuery({ queryKey: ["site-content", "home"], queryFn: async () => (await api.get<{ data: SiteContentValue[] }>("/site-content?section=home")).data.data });
  const content = Object.fromEntries((contentQuery.data || []).map((item) => [item.key, item.value]));
  const text = (key: string, fallback: string) => content[key]?.trim() || fallback;
  const media = (key: string, fallback: string) => contentAssetUrl(text(key, fallback));
  const showcase = showcaseDefaults.map((item, index) => ({
    ...item,
    eyebrow: text(`home.showcase.${index + 1}.eyebrow`, item.eyebrow),
    title: text(`home.showcase.${index + 1}.title`, item.title),
    text: text(`home.showcase.${index + 1}.text`, item.text),
    source: media(`home.showcase.${index + 1}.source`, item.source),
  }));
  const stats = [
    [text("home.stats.styles.value", "5+"), text("home.stats.styles.label", "Phong cách tiệc cưới")],
    [text("home.stats.menus.value", "15"), text("home.stats.menus.label", "Combo thực đơn")],
    [text("home.stats.deposit.value", "50%"), text("home.stats.deposit.label", "Mức cọc tiêu chuẩn")],
    [text("home.stats.tracking.value", "24/7"), text("home.stats.tracking.label", "Theo dõi hợp đồng")],
  ];
  const steps = defaultSteps.map((item, index) => ({
    ...item,
    title: text(`home.process.step.${index + 1}.title`, item.title),
    text: text(`home.process.step.${index + 1}.text`, item.text),
  }));

  return <>
    <section className="home-hero relative h-[calc(100svh-96px)] min-h-[580px] max-h-[790px] overflow-hidden text-white">
      <InteractiveRingsImage source={media("home.hero.image", "/media/wedding-rings-hero.jpg")} />
      <div className="home-hero__veil absolute inset-0" />
      <div className="page-container relative z-10 flex h-full items-end pb-14 pt-24 sm:items-center sm:pb-10 sm:pt-10">
        <div className="max-w-2xl">
          <p className="hero-enter hero-enter--1 mb-4 flex items-center gap-2 text-xs font-semibold uppercase text-champagne-300 sm:text-sm"><Sparkles className="h-4 w-4" />{text("home.hero.eyebrow", "Dịch vụ tiệc cưới trọn gói tại Đà Nẵng")}</p>
          <h1 className="hero-enter hero-enter--2 font-display text-5xl font-bold leading-tight sm:text-6xl lg:text-7xl">{text("home.hero.title", "Green Wedding")}</h1>
          <p className="hero-enter hero-enter--3 mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg">{text("home.hero.description", "Một ngày cưới mang dấu ấn riêng, được chăm chút từ không gian, thực đơn đến từng mốc hợp đồng và thanh toán.")}</p>
          <div className="hero-enter hero-enter--4 mt-7 flex flex-wrap gap-3"><Button asChild variant="gold" className="h-12 px-6"><Link to={user ? "/customer/packages" : "/packages"}>{text("home.hero.primaryCta", "Khám phá gói cưới")} <ArrowRight className="h-4 w-4" /></Link></Button></div>
          <div className="hero-enter hero-enter--5 mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/80 sm:text-sm">{[1, 2, 3].map((index) => <span key={index} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-champagne-300" />{text(`home.hero.benefit.${index}`, ["Chi phí rõ ràng", "Thực đơn linh hoạt", "Theo dõi trực tuyến"][index - 1]!)}</span>)}</div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 z-10 h-px bg-champagne-300/45" />
    </section>

    <section className="border-b border-primary-100 bg-white py-8"><ScrollReveal className="page-container grid grid-cols-2 gap-6 text-center md:grid-cols-4">{stats.map(([value, label]) => <div key={`${value}-${label}`}><div className="font-display text-3xl font-bold text-primary-700">{value}</div><div className="mt-1 text-xs text-slate-500">{label}</div></div>)}</ScrollReveal></section>

    {showcase.map((item, index) => <section key={`${item.source}-${index}`} className={`${item.tone === "dark" ? "bg-primary-900 text-white" : item.tone === "soft" ? "bg-[#effaf8]" : "bg-white"} py-16 sm:py-24`}><div className={`page-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${index % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}><ScrollReveal className="overflow-hidden rounded-lg border border-white/10 bg-black shadow-soft"><video className="aspect-[16/10] w-full object-cover" src={item.source} muted autoPlay loop playsInline preload="metadata" aria-label={item.title} /></ScrollReveal><ScrollReveal delay={120}><p className={`text-sm font-semibold uppercase ${item.tone === "dark" ? "text-champagne-300" : "text-primary-600"}`}>{item.eyebrow}</p><h2 className="mt-3 max-w-xl font-display text-3xl font-bold sm:text-4xl">{item.title}</h2><p className={`mt-4 max-w-xl text-base leading-7 ${item.tone === "dark" ? "text-primary-100" : "text-slate-600"}`}>{item.text}</p><Button asChild variant={item.tone === "dark" ? "gold" : "secondary"} className="mt-7"><Link to="/contact">{text("home.showcase.cta", "Đặt lịch tư vấn")} <ArrowRight className="h-4 w-4" /></Link></Button></ScrollReveal></div></section>)}

    <section className="bg-[#f8fffe] py-16 sm:py-20"><div className="page-container"><ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase text-primary-600">{text("home.menu.eyebrow", "Bếp tiệc Green Wedding")}</p><h2 className="mt-2 font-display text-3xl font-bold text-ink">{text("home.menu.title", "Món ăn được chọn theo câu chuyện của bạn")}</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{"Giá gói đã bao gồm một combo thực đơn bạn chọn, âm thanh và ánh sáng. Chọn hoặc đổi combo không tính thêm tiền."}</p></div><Link to={user ? "/customer/contracts/new" : "/login"} className="flex items-center gap-2 text-sm font-semibold text-primary-700">{text("home.menu.cta", "Tùy biến thực đơn")} <ArrowRight className="h-4 w-4" /></Link></ScrollReveal><div className="mt-8">{menus.isLoading ? <LoadingState /> : menus.isError ? <ErrorState message={errorMessage(menus.error)} /> : <div className="grid gap-4 md:grid-cols-3">{menus.data?.slice(0, 3).map((combo, index) => <ScrollReveal key={combo.id} delay={index * 90} className="rounded-lg border border-primary-100 bg-white p-5 shadow-sm"><p className="text-xs font-semibold uppercase text-champagne-700">{combo.groupName}</p><h3 className="mt-2 font-display text-xl font-bold text-ink">{combo.name}</h3><p className="mt-2 text-sm text-slate-500">{combo.dishes.slice(0, 4).map((dish) => dish.name).join(" · ")}{combo.dishes.length > 4 ? " · ..." : ""}</p><p className="mt-5 text-sm font-semibold text-primary-700">{"Đã bao gồm trong gói cưới · Không phụ thu"}</p></ScrollReveal>)}</div>}</div></div></section>

    <section className="py-16 sm:py-20"><div className="page-container"><ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase text-primary-600">{text("home.packages.eyebrow", "Lựa chọn được yêu thích")}</p><h2 className="mt-2 max-w-2xl font-display text-3xl font-bold text-ink">{text("home.packages.title", "Không gian cưới dành cho câu chuyện của bạn")}</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">{text("home.packages.description", "Từ tối giản đến sang trọng, mỗi gói đều có thể điều chỉnh theo số bàn, địa điểm và ngân sách.")}</p></div><Link to="/packages" className="flex items-center gap-2 text-sm font-semibold text-primary-700">{text("home.packages.cta", "Xem tất cả")} <ArrowRight className="h-4 w-4" /></Link></ScrollReveal><div className="mt-8">{packages.isLoading ? <LoadingState /> : packages.isError ? <ErrorState message={errorMessage(packages.error)} /> : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">{packages.data?.slice(0, 4).map((item, index) => <ScrollReveal key={item.id} delay={index * 90}><PackageCard item={item} /></ScrollReveal>)}</div>}</div></div></section>

    <section className="bg-white py-16 sm:py-20"><div className="page-container"><ScrollReveal className="max-w-2xl"><p className="text-sm font-semibold uppercase text-primary-600">{text("home.process.eyebrow", "Quy trình rõ ràng")}</p><h2 className="mt-2 font-display text-3xl font-bold text-ink">{text("home.process.title", "Bốn bước để an tâm tận hưởng ngày vui")}</h2><p className="mt-3 text-sm leading-6 text-slate-600">{text("home.process.description", "Mỗi giai đoạn đều có trạng thái, chi phí và người phụ trách rõ ràng trên hệ thống.")}</p></ScrollReveal><div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 md:grid-cols-4">{steps.map(({ icon: Icon, title, text: stepText }, index) => <ScrollReveal key={title} delay={index * 90} className="h-full bg-white"><div className="h-full p-6"><div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-md bg-primary-50 text-primary-700"><Icon className="h-5 w-5" /></span><span className="font-display text-2xl text-champagne-500">0{index + 1}</span></div><h3 className="mt-5 font-bold text-ink">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{stepText}</p></div></ScrollReveal>)}</div></div></section>

    <section className="bg-primary-900 py-14 text-white"><ScrollReveal className="page-container flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><div className="flex items-center gap-2 text-champagne-300"><MapPin className="h-5 w-5" /><span className="text-sm font-semibold">{text("home.footer.location", "Điện Bàn Bắc, Đà Nẵng")}</span></div><h2 className="mt-2 max-w-3xl font-display text-3xl font-bold">{text("home.footer.title", "Ngày vui của bạn, trách nhiệm của Green Wedding.")}</h2></div><Button asChild variant="gold"><Link to="/contact">{text("home.footer.cta", "Đặt lịch tư vấn")}</Link></Button></ScrollReveal></section>
  </>;
};
