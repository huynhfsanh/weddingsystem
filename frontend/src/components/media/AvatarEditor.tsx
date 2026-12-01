import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import type { User } from "@/types";
import { api, errorMessage } from "@/lib/api";
import { imageRequestBody } from "@/lib/image-upload";
import { DeviceImageField } from "./DeviceImageField";
import { UserAvatar } from "./UserAvatar";
import { Button } from "@/components/ui/button";

export const AvatarEditor = ({ user, endpoint = "/auth/avatar", onSaved }: { user: User; endpoint?: string; onSaved: (user: User) => void }) => {
  const [message, setMessage] = useState(""); const [reset, setReset] = useState(0);
  const change = useMutation({ mutationFn: async (file: File | null) => {
    if (!file) return (await api.delete<{ data: User }>(endpoint)).data.data;
    return (await api.post<{ data: User }>(endpoint, imageRequestBody({}, file, "avatar"))).data.data;
  }, onSuccess: (next) => { onSaved(next); setReset(value => value + 1); setMessage(next.avatarUrl ? "Đã cập nhật ảnh đại diện." : "Đã gỡ ảnh đại diện."); }, onError: reason => setMessage(errorMessage(reason)) });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const file = new FormData(event.currentTarget).get("avatar");
    if (!(file instanceof File) || !file.size) { setMessage("Vui lòng chọn ảnh đại diện."); return; }
    change.mutate(file);
  };
  return <section className="my-5 space-y-3 rounded-md border border-slate-200 bg-white p-4">
    <div className="flex items-center gap-3"><UserAvatar user={user} className="h-16 w-16 text-xl" /><div><h3 className="font-semibold">Ảnh đại diện</h3><p className="text-sm text-slate-500">{user.fullName}</p></div></div>
    <form onSubmit={submit} className="space-y-3">
      <DeviceImageField key={`${user.id}-${reset}`} fileName="avatar" label="Ảnh đại diện" allowUrl={false} required disabled={change.isPending} />
      <div className="flex flex-wrap gap-2"><Button disabled={change.isPending}>Lưu ảnh đại diện</Button>{user.avatarUrl && <Button type="button" variant="secondary" disabled={change.isPending} onClick={() => change.mutate(null)}>Gỡ ảnh đại diện</Button>}</div>
    </form>
    {message && <p role="status" className="text-sm text-primary-700">{message}</p>}
  </section>;
};
