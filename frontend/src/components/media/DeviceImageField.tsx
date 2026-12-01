import { useEffect, useId, useRef, useState } from "react";
import { assetUrl } from "@/lib/utils";
import { assertImageFile, IMAGE_ACCEPT } from "@/lib/image-upload";

export const DeviceImageField = ({ defaultUrl = "", fileName = "image", urlName = "imageUrl", label = "Ảnh", required = false, disabled = false, allowUrl = true }: { defaultUrl?: string; fileName?: string; urlName?: string; label?: string; required?: boolean; disabled?: boolean; allowUrl?: boolean }) => {
  const id = useId(); const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(defaultUrl); const [file, setFile] = useState<File>(); const [preview, setPreview] = useState(""); const [error, setError] = useState("");
  useEffect(() => {
    setUrl(defaultUrl); setFile(undefined); setError("");
    if (input.current) { input.current.value = ""; input.current.setCustomValidity(""); }
  }, [defaultUrl]);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const objectUrl = URL.createObjectURL(file); setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  useEffect(() => {
    const form = input.current?.form;
    const reset = () => { setFile(undefined); setUrl(defaultUrl); setError(""); input.current?.setCustomValidity(""); };
    form?.addEventListener("reset", reset); return () => form?.removeEventListener("reset", reset);
  }, [defaultUrl]);
  return <div className="min-w-0 space-y-2 rounded-md border border-slate-200 p-3">
    <label htmlFor={id} className="block text-sm font-semibold">{label} — chọn từ thiết bị</label>
    <input ref={input} id={id} name={fileName} type="file" accept={IMAGE_ACCEPT} required={required && !allowUrl} disabled={disabled} className="block w-full min-w-0 text-sm" onChange={(event) => {
      const next = event.target.files?.[0];
      try { if (next) assertImageFile(next); setError(""); event.target.setCustomValidity(""); setFile(next); }
      catch (reason) { const text = reason instanceof Error ? reason.message : "Ảnh không hợp lệ."; setError(text); setFile(undefined); event.target.value = ""; event.target.setCustomValidity(text); }
    }} />
    <p className="text-xs text-slate-500">Chọn ảnh trên máy tính hoặc thư viện điện thoại. JPG/PNG/WebP, tối đa 8 MB.</p>
    {file && <button type="button" disabled={disabled} className="text-xs font-semibold text-primary-700" onClick={() => { setFile(undefined); setError(""); if (input.current) { input.current.value = ""; input.current.setCustomValidity(""); } }}>Bỏ file đã chọn</button>}
    {allowUrl && <label className="block text-xs text-slate-500">Hoặc dùng đường dẫn ảnh<input name={urlName} type="text" value={url} disabled={disabled || !!file} required={required && !file} onChange={(event) => { setUrl(event.target.value); setError(""); input.current?.setCustomValidity(""); }} className="form-control mt-1" placeholder="Không cần nhập khi đã chọn file" /></label>}
    {(preview || url) && <img src={preview || assetUrl(url)} alt={`Xem trước ${label.toLocaleLowerCase("vi-VN")}`} className="max-h-40 w-full rounded-md object-contain" />}
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
  </div>;
};
