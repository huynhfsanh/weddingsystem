import axios from "axios";
import { contractFieldLabels, readValidationErrors, validateContractDetails, type ContractFormErrors } from "@/lib/contract-validation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CalendarCheck, Check, ExternalLink, LoaderCircle, ReceiptText, UtensilsCrossed } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { Contract, MenuCombo, MenuDish, User, WeddingPackage } from "@/types";
import { assetUrl, formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorState, LoadingState } from "@/components/common/AsyncState";
import { MapPicker, type MapValue } from "@/components/maps/MapPicker";
import { DishImage } from "@/components/media/DishImage";

export const CreateContractPage = ({ admin = false }: { admin?: boolean }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [packageId, setPackageId] = useState(params.get("package") || "");
  const [menuComboId, setMenuComboId] = useState("");
  const [tables, setTables] = useState(20);
  const [selectedPackageItems, setSelectedPackageItems] = useState<Record<string, boolean>>({});
  const [replacements, setReplacements] = useState<Record<string, string>>({});
  const [map, setMap] = useState<MapValue>({ address: "" });
  const [customerId, setCustomerId] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContractFormErrors>({});
  const focusFirstError = (errors: ContractFormErrors) => {
    for (const field of Object.keys(errors)) {
      const element = document.getElementsByName(field)[0];
      if (element instanceof HTMLElement) { element.focus(); element.scrollIntoView({ block: "center", behavior: "smooth" }); break; }
    }
  };
  const fieldError = (name: string) => fieldErrors[name] ? <span id={`${name}-error`} role="alert" className="mt-1 block text-sm text-red-700">{fieldErrors[name]}</span> : null;

  const packages = useQuery({
    queryKey: ["packages"],
    queryFn: async () => (await api.get<{ data: WeddingPackage[] }>("/packages")).data.data,
    select: (items) => items.map((item) => ({ ...item, imageUrl: assetUrl(item.imageUrl || item.images?.[0]?.url || "") })),
  });
  const menus = useQuery({ queryKey: ["menu-combos"], queryFn: async () => (await api.get<{ data: MenuCombo[] }>("/menu-combos")).data.data });
  const dishes = useQuery({ queryKey: ["menu-dishes"], queryFn: async () => (await api.get<{ data: MenuDish[] }>("/menu-combos/dishes")).data.data });
  const customers = useQuery({ queryKey: ["admin-users", "CUSTOMER"], enabled: admin, queryFn: async () => (await api.get<{ data: User[] }>("/users?role=CUSTOMER")).data.data });

  const chosen = packages.data?.find((item) => item.id === packageId);
  const chosenMenu = menus.data?.find((item) => item.id === menuComboId);
  const packageItems = chosen?.packageItems?.filter((item) => item.catalogItem.isActive) || [];
  useEffect(() => {
    if (!chosen) return;
    setTables(chosen.standardTables);
    setSelectedPackageItems(Object.fromEntries((chosen.packageItems || []).filter((entry) => entry.catalogItem.isActive).map((entry) => [entry.catalogItem.id, entry.isRequired])));
    setError("");
  }, [chosen?.id]);
  const estimate = useMemo(() => {
    if (!chosen) return 0;
    const packageAmount = Math.round(Number(chosen.basePrice) / chosen.standardTables * tables);
    const optionalItemAmount = packageItems.filter((item) => !item.isRequired && selectedPackageItems[item.catalogItem.id]).reduce((sum, item) => sum + Math.round(Number(item.catalogItem.unitPrice) * item.quantity), 0);
    return packageAmount + optionalItemAmount;
  }, [chosen, chosenMenu, tables, packageItems, selectedPackageItems]);

  const mutation = useMutation({
    mutationFn: async (body: unknown) => (await api.post<{ data: Contract }>("/contracts", body)).data.data,
    onSuccess: (data) => navigate(admin ? `/admin/contracts/${data.id}` : `/customer/contracts/${data.id}`),
    onError: (reason) => {
      const errors = readValidationErrors(axios.isAxiosError(reason) ? reason.response?.data : undefined);
      setFieldErrors(errors); setError(errorMessage(reason)); focusFirstError(errors);
    },
  });
  if (packages.isLoading || menus.isLoading || dishes.isLoading || (admin && customers.isLoading)) return <LoadingState />;
  if (packages.isError || menus.isError || dishes.isError || customers.isError) return <ErrorState message={errorMessage(packages.error || menus.error || dishes.error || customers.error)} />;

  const choosePackage = (item: WeddingPackage) => {
    setPackageId(item.id);
    setTables(item.standardTables);
    setSelectedPackageItems(Object.fromEntries((item.packageItems || []).filter((entry) => entry.catalogItem.isActive).map((entry) => [entry.catalogItem.id, entry.isRequired])));
  };
  const chooseMenu = (id: string) => {
    setMenuComboId(id);
    const combo = menus.data?.find((item) => item.id === id);
    setReplacements(Object.fromEntries((combo?.dishes || []).map((dish) => [dish.id, dish.id])));
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const details = { packageId, menuComboId, tableCount: tables, setupDate: String(data.get("setupDate") || ""), eventDate: String(data.get("eventDate") || ""), hostName: String(data.get("hostName") || "").trim(), hostPhone: String(data.get("hostPhone") || "").trim(), address: map.address.trim(), notes: String(data.get("notes") || "") };
    const errors = validateContractDetails(details);
    if (admin && !customerId) errors.customerId = "Vui lòng chọn khách hàng.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) { setError("Vui lòng kiểm tra các trường được báo lỗi."); focusFirstError(errors); return; }
    mutation.mutate({
      customerId: admin ? customerId : undefined,
      packageId,
      menuComboId,
      tableCount: tables,
      setupDate: details.setupDate, eventDate: details.eventDate,
      hostName: details.hostName, hostPhone: details.hostPhone, notes: details.notes || undefined,
      ...map, address: details.address,
      selectedPackageItemIds: packageItems.filter((item) => item.isRequired || selectedPackageItems[item.catalogItem.id]).map((item) => item.catalogItem.id),
      menuSelections: chosenMenu?.dishes.map((dish) => ({ originalDishId: dish.id, selectedDishId: replacements[dish.id] || dish.id })) || [],
    });
  };

  return <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_340px]">
    <div className="space-y-6">
      <div><h1 className="font-display text-3xl font-bold text-ink">{admin ? "Tạo hợp đồng cho khách hàng" : "Tạo kế hoạch ngày cưới"}</h1><p className="mt-2 text-sm text-slate-500">Mỗi ngày nhận tối đa 3 tiệc. Bạn được đặt hợp đồng mới ngay sau khi thanh toán đủ hợp đồng trước, không cần chờ thêm ngày.</p></div>
      <Card><CardHeader><h2 className="font-bold">1. Chọn gói cưới</h2></CardHeader><CardContent><div className="grid gap-3 sm:grid-cols-2">{packages.data?.map((item) => <button type="button" key={item.id} onClick={() => choosePackage(item)} className={`flex items-center gap-3 rounded-md border p-3 text-left transition ${packageId === item.id ? "border-primary-500 bg-primary-50" : "border-slate-200 hover:border-primary-200"}`}><img src={item.imageUrl} className="h-16 w-20 rounded object-cover" alt="" /><span><span className="block font-semibold">{item.name}</span><span className="text-xs text-slate-500">{formatCurrency(item.basePrice)} · {item.standardTables} bàn</span></span>{packageId === item.id && <Check className="ml-auto h-5 w-5 text-primary-700" />}</button>)}</div><label className="mt-5 block"><span className="field-label">Số bàn</span><input name="tableCount" required aria-invalid={!!fieldErrors.tableCount} aria-describedby="tableCount-error" className="form-control max-w-48" type="number" step={1} min={1} value={tables} onChange={(event) => setTables(Number(event.target.value))} />{fieldError("tableCount")}</label></CardContent></Card>
      <Card><CardHeader><h2 className="font-bold">2. Hạng mục trong gói</h2></CardHeader><CardContent><p className="mb-4 text-sm text-slate-500">Giá gói đã gồm một combo thực đơn, âm thanh và ánh sáng. Các hạng mục tùy chọn khác chỉ cộng thêm khi bạn chọn.</p>{packageItems.length ? <div className="grid gap-3 sm:grid-cols-2">{packageItems.map(({ catalogItem, quantity, isRequired }) => { const selected = isRequired || !!selectedPackageItems[catalogItem.id]; return <label key={catalogItem.id} className={`flex items-center justify-between rounded-md border p-4 ${selected ? "border-primary-300 bg-primary-50" : "border-slate-200 bg-slate-50"}`}><span><span className="block text-sm font-semibold">{catalogItem.name}</span><span className="mt-1 block text-xs text-slate-500">{isRequired ? "Đã gồm trong giá gói · Bắt buộc" : `Cộng thêm ${formatCurrency(Number(catalogItem.unitPrice) * quantity)}`}</span></span><input type="checkbox" checked={selected} disabled={isRequired} onChange={(event) => setSelectedPackageItems({ ...selectedPackageItems, [catalogItem.id]: event.target.checked })} className="h-5 w-5 accent-teal-700" /></label>; })}</div> : <p className="text-sm text-amber-700">Gói này chưa được cấu hình hạng mục.</p>}</CardContent></Card>
      <Card><CardHeader><h2 className="flex items-center gap-2 font-bold"><UtensilsCrossed className="h-5 w-5 text-primary-700" />3. Chọn combo thực đơn</h2></CardHeader><CardContent><label><span className="field-label">Combo dành cho mỗi bàn</span><select required value={menuComboId} onChange={(event) => chooseMenu(event.target.value)} className="form-control"><option value="">Chọn combo thực đơn</option>{[...new Set(menus.data?.map((item) => item.groupName))].map((group) => <optgroup key={group} label={group}>{menus.data?.filter((item) => item.groupName === group).map((item) => <option key={item.id} value={item.id}>{item.name}{" · Đã gồm trong gói, không phụ thu"}</option>)}</optgroup>)}</select></label>{chosenMenu && <div className="mt-5 space-y-3"><div className="rounded-md bg-primary-50 p-3 text-sm text-primary-900">Chọn một combo hoặc thay món đang hoạt động; không phụ thu thực đơn. Nhấn ảnh để xem món ở kích thước lớn.</div>{chosenMenu.dishes.map((dish, index) => { const selectedDish = dishes.data?.find((item) => item.id === (replacements[dish.id] || dish.id)); const changed = selectedDish?.id !== dish.id; return <div key={dish.id} className="grid gap-3 rounded-md border border-slate-200 p-3 sm:grid-cols-[36px_64px_1fr_1fr]"><span className="grid h-8 w-8 place-items-center rounded-full bg-primary-50 text-sm font-bold text-primary-700">{index + 1}</span><DishImage url={dish.imageUrl} name={dish.name} size="sm" /><div><div className="text-xs text-slate-500">Món trong combo</div><div className="mt-1 text-sm font-semibold">{dish.name}</div>{dish.referenceUrl && <a href={dish.referenceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-primary-700">Tham khảo <ExternalLink className="h-3 w-3" /></a>}</div><label><span className="field-label">{changed ? "Món thay thế" : "Giữ nguyên món"}</span><select value={replacements[dish.id] || dish.id} onChange={(event) => setReplacements({ ...replacements, [dish.id]: event.target.value })} className="form-control"><option value={dish.id}>Giữ nguyên: {dish.name}</option>{dishes.data?.filter((option) => option.id !== dish.id).map((option) => <option key={option.id} value={option.id}>{option.name} · {option.combo?.groupName}</option>)}</select>{changed && selectedDish && <div className="mt-2 flex items-center gap-2"><DishImage url={selectedDish.imageUrl} name={selectedDish.name} size="sm" /><span className="text-xs font-semibold text-primary-700">{selectedDish.name}</span></div>}</label></div>; })}</div>}</CardContent></Card>
      <Card><CardHeader><h2 className="font-bold">4. Thời gian và gia chủ</h2></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2">{admin && <label className="sm:col-span-2"><span className="field-label">Khách hàng sở hữu hợp đồng</span><select required name="customerId" value={customerId} onChange={(event) => setCustomerId(event.target.value)} className="form-control"><option value="">Chọn khách hàng</option>{customers.data?.filter((item) => item.status === "ACTIVE").map((item) => <option key={item.id} value={item.id}>{item.fullName} · {item.email}</option>)}</select></label>}<label><span className="field-label">Ngày lắp đặt</span><input required name="setupDate" aria-invalid={!!fieldErrors.setupDate} aria-describedby="setupDate-error" type="datetime-local" className="form-control" />{fieldError("setupDate")}</label><label><span className="field-label">Ngày tổ chức</span><input required name="eventDate" aria-invalid={!!fieldErrors.eventDate} aria-describedby="eventDate-error" type="datetime-local" className="form-control" />{fieldError("eventDate")}</label><label><span className="field-label">Tên gia chủ</span><input required name="hostName" aria-invalid={!!fieldErrors.hostName} aria-describedby="hostName-error" minLength={2} maxLength={191} className="form-control" />{fieldError("hostName")}</label><label><span className="field-label">Số điện thoại</span><input required name="hostPhone" aria-invalid={!!fieldErrors.hostPhone} aria-describedby="hostPhone-error" type="tel" minLength={9} maxLength={20} className="form-control" />{fieldError("hostPhone")}</label><label className="sm:col-span-2"><span className="field-label">Ghi chú</span><textarea name="notes" aria-invalid={!!fieldErrors.notes} aria-describedby="notes-error" maxLength={2000} className="min-h-24 w-full rounded-md border border-slate-200 p-3 text-sm" />{fieldError("notes")}</label></CardContent></Card>
      <Card><CardHeader><h2 className="font-bold">5. Địa điểm tổ chức</h2></CardHeader><CardContent><MapPicker value={map} onChange={setMap} error={fieldErrors.address} /></CardContent></Card>
    </div>
    <aside className="self-start xl:sticky xl:top-28"><Card className="border-primary-200"><CardContent><ReceiptText className="h-7 w-7 text-primary-700" /><h2 className="mt-3 font-display text-xl font-bold">Tóm tắt dự kiến</h2><dl className="mt-5 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-slate-500">Gói cưới</dt><dd className="text-right font-semibold">{chosen?.name || "Chưa chọn"}</dd></div><div className="flex justify-between gap-4"><dt className="text-slate-500">Thực đơn</dt><dd className="text-right font-semibold">{chosenMenu ? `${chosenMenu.groupName} - ${chosenMenu.name}` : "Chưa chọn"}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Số bàn</dt><dd className="font-semibold">{tables}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Hạng mục</dt><dd className="font-semibold">{packageItems.filter((item) => item.isRequired || selectedPackageItems[item.catalogItem.id]).length}/{packageItems.length}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Món thay thế</dt><dd className="font-semibold">{chosenMenu?.dishes.filter((dish) => replacements[dish.id] && replacements[dish.id] !== dish.id).length || 0}</dd></div></dl><div className="mt-5 border-t border-slate-200 pt-5"><div className="text-xs text-slate-500">Tổng tạm tính</div><div className="mt-1 text-2xl font-bold text-primary-700">{formatCurrency(estimate)}</div><div className="mt-2 text-sm text-slate-500">Cọc dự kiến 50%: {formatCurrency(estimate * .5)}</div></div>{error && <div role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700"><p>{error}</p>{Object.keys(fieldErrors).length > 0 && <ul className="mt-2 list-disc space-y-1 pl-4">{Object.entries(fieldErrors).map(([field, message]) => <li key={field}><b>{contractFieldLabels[field] || "Thông tin hợp đồng"}:</b> {message}</li>)}</ul>}</div>}<Button className="mt-5 w-full" disabled={!packageId || !menuComboId || (admin && !customerId) || mutation.isPending}><CalendarCheck className="h-4 w-4" />{mutation.isPending && <LoaderCircle className="h-4 w-4 animate-spin" />}Xác nhận hợp đồng</Button></CardContent></Card></aside>
  </form>;
};
