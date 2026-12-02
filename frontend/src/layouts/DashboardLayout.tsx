import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, BriefcaseBusiness, CalendarDays, CircleDollarSign, ClipboardList, FileImage, FileText, LayoutDashboard, LifeBuoy, LogOut, Menu, MessageCircle, Package, ShieldCheck, TriangleAlert, UserRound, Users, UtensilsCrossed, X } from "lucide-react";
import { useState, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthContext";
import type { Role } from "@/types";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { UserAvatar } from "@/components/media/UserAvatar";

type NavItem = { to: string; label: string; icon: ComponentType<{ className?: string }> };
type NavSection = { label: string; items: NavItem[] };

const nav: Record<Role, NavSection[]> = {
  CUSTOMER: [{ label: "Khách hàng", items: [
    { to: "/customer/dashboard", label: "Tổng quan", icon: LayoutDashboard }, { to: "/customer/packages", label: "Gói cưới", icon: Package },
    { to: "/customer/contracts", label: "Hợp đồng", icon: FileText }, { to: "/customer/payments", label: "Thanh toán", icon: CircleDollarSign },
    { to: "/customer/notifications", label: "Thông báo", icon: Bell }, { to: "/customer/profile", label: "Hồ sơ", icon: UserRound },
  ] }],
  ADMIN: [
    { label: "Điều hành", items: [
      { to: "/admin/dashboard", label: "Tổng quan", icon: LayoutDashboard }, { to: "/admin/contracts", label: "Hợp đồng", icon: FileText },
      { to: "/admin/assignments", label: "Điều phối", icon: CalendarDays }, { to: "/admin/users", label: "Người dùng", icon: Users },
    ] },
    { label: "Dịch vụ", items: [
      { to: "/admin/packages", label: "Gói cưới", icon: Package }, { to: "/admin/menu-combos", label: "Thực đơn", icon: UtensilsCrossed },
      { to: "/admin/payments", label: "Thanh toán", icon: CircleDollarSign },
      { to: "/admin/bank-transactions", label: "Sổ giao dịch", icon: ClipboardList },

    ] },
    { label: "Hiện trường", items: [
      { to: "/admin/photos", label: "Ảnh hiện trường", icon: FileImage }, { to: "/admin/damages", label: "Hư hại", icon: TriangleAlert },
      { to: "/admin/staff-rates", label: "Công việc", icon: BriefcaseBusiness }, { to: "/admin/attendance", label: "Chấm công", icon: CalendarDays },
    ] },
    { label: "Hệ thống", items: [
      { to: "/admin/chatbot/faqs", label: "Kiến thức chatbot", icon: MessageCircle }, { to: "/admin/support-requests", label: "Hỗ trợ", icon: LifeBuoy },
      { to: "/admin/faqs", label: "Câu hỏi thường gặp", icon: FileText },
      { to: "/admin/site-content", label: "Nội dung trang khách", icon: FileText },
      { to: "/admin/settings", label: "Thông tin doanh nghiệp", icon: BriefcaseBusiness },
      { to: "/admin/audit-logs", label: "Nhật ký", icon: ShieldCheck },
      { to: "/admin/profile", label: "Hồ sơ", icon: UserRound },
    ] },
  ],
  STAFF: [
    { label: "Công việc", items: [
      { to: "/staff/dashboard", label: "Hôm nay", icon: LayoutDashboard }, { to: "/staff/assignments", label: "Ca làm việc", icon: CalendarDays },
    ] },
    { label: "Cá nhân", items: [
      { to: "/staff/attendance", label: "Chấm công", icon: CalendarDays }, { to: "/staff/notifications", label: "Thông báo", icon: Bell },
      { to: "/staff/profile", label: "Hồ sơ", icon: UserRound },
    ] },
  ],
};

const roleCaption: Record<Role, string> = { ADMIN: "Không gian quản trị", STAFF: "Không gian làm việc", CUSTOMER: "Khu vực khách hàng" };
const roleIcon: Record<Role, ComponentType<{ className?: string }>> = { ADMIN: ShieldCheck, STAFF: BriefcaseBusiness, CUSTOMER: UserRound };

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  if (!user) return null;
  const sections = nav[user.role.code];
  const items = sections.flatMap((section) => section.items);
  const current = items.find((item) => location.pathname.startsWith(item.to));
  const RoleIcon = roleIcon[user.role.code];
  const sidebar = <>
    <div className="flex min-h-20 items-center gap-2 border-b border-primary-100 px-5"><BrandLogo compact /><Button size="icon" variant="ghost" aria-label="Đóng menu" className="ml-auto lg:hidden" onClick={() => setOpen(false)}><X /></Button></div>
    <div className="mx-4 mt-4 flex items-center gap-3 rounded-md border border-white bg-white/70 p-3 shadow-sm"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary-50 text-primary-700"><RoleIcon className="h-4.5 w-4.5" /></span><div className="min-w-0"><p className="truncate text-xs font-bold text-primary-900">{roleCaption[user.role.code]}</p><p className="mt-0.5 truncate text-[11px] text-slate-500">Green Wedding</p></div></div>
    <nav className="flex-1 overflow-y-auto px-3 pb-4 pt-5">{sections.map((section) => <section key={section.label} className="mb-5 last:mb-0"><p className="mb-2 px-3 text-[10px] font-bold uppercase text-primary-700/70">{section.label}</p><div className="space-y-1">{section.items.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-md border-l-2 px-2.5 py-2 text-sm font-medium transition ${isActive ? "border-champagne-500 bg-white text-primary-900 shadow-[0_6px_20px_rgba(32,91,66,0.10)]" : "border-transparent text-slate-700 hover:border-primary-200 hover:bg-white/70 hover:text-primary-900"}`}>{({ isActive }) => <><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${isActive ? "bg-primary-50 text-primary-700" : "bg-white/60 text-primary-700"}`}><Icon className="h-4 w-4" /></span><span className="truncate">{label}</span></>}</NavLink>)}</div></section>)}</nav>
    <div className="border-t border-primary-100 p-3"><button className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-red-700" onClick={async () => { await logout(); navigate("/"); }}><LogOut className="h-5 w-5" />Đăng xuất</button></div>
  </>;
  return <div className="management-shell min-h-screen lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
    <aside className="management-sidebar hidden h-screen flex-col lg:sticky lg:top-0 lg:flex">{sidebar}</aside>
    {open && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Đóng menu" className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} /><aside className="management-sidebar relative flex h-full w-[286px] max-w-[86vw] flex-col shadow-2xl">{sidebar}</aside></div>}
    <div className="min-w-0"><header className="management-header sticky top-0 z-30 flex h-[72px] items-center border-b border-primary-100 bg-white/95 px-4 backdrop-blur sm:px-6"><Button variant="ghost" size="icon" className="mr-2 lg:hidden" aria-label="Mở menu" onClick={() => setOpen(true)}><Menu /></Button><div className="min-w-0"><h1 className="truncate text-base font-bold text-ink sm:text-lg">{current?.label || "Hệ thống quản lý"}</h1><p className="hidden text-xs text-slate-500 sm:block">{roleCaption[user.role.code]}</p></div><div className="ml-auto flex min-w-0 items-center gap-3"><NavLink to={`/${user.role.code.toLowerCase()}/profile`} aria-label="Hồ sơ cá nhân" className="rounded-full"><UserAvatar user={user} /></NavLink><div className="hidden min-w-0 text-right sm:block"><div className="max-w-52 truncate text-sm font-semibold text-slate-800">{user.fullName}</div><div className="max-w-52 truncate text-xs text-slate-500">{user.email}</div></div></div></header><main className="management-content mx-auto w-full max-w-[1680px] p-4 sm:p-6 lg:p-8 xl:p-10"><Outlet /></main></div>
  </div>;
};
