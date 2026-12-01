import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
export const PackageItemsInline = () => {
  const [open, setOpen] = useState(false); const client = useQueryClient();
  const create = useMutation({ mutationFn: (body: unknown) => api.post("/catalog-items", body), onSuccess: () => { client.invalidateQueries({ queryKey: ["catalog"] }); setOpen(false); } });
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); create.mutate({ name: data.name, type: data.type, unit: "gói", unitPrice: 0, isActive: true }); };
  return <div className="mb-5 rounded-md border border-slate-200 bg-white p-4"><Button type="button" variant="secondary" onClick={() => setOpen(!open)}>{open ? "Đóng thêm hạng mục" : "Thêm hạng mục cho gói cưới"}</Button>{open && <form onSubmit={submit} className="mt-3 flex flex-wrap gap-3"><input name="name" required minLength={2} className="form-control max-w-sm" placeholder="Tên hạng mục" /><select name="type" className="form-control max-w-xs"><option value="DECORATION">Trang trí</option><option value="EQUIPMENT">Thiết bị</option><option value="SERVICE">Dịch vụ</option><option value="FOOD">Thực đơn</option><option value="TRANSPORT">Vận chuyển</option></select><Button disabled={create.isPending}>Thêm</Button><p className="w-full text-xs text-slate-500">Sau khi thêm, chọn hạng mục trong biểu mẫu gói cưới rồi lưu. Hạng mục thêm ở đây được cấu hình nằm trong giá gói.</p></form>}{create.isError && <p role="alert" className="mt-2 text-sm text-red-600">{errorMessage(create.error)}</p>}</div>;
};
