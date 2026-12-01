import { resolveApiBaseUrl } from "./api-url";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const formatCurrency = (value: number | string) => `${Number(value).toLocaleString("vi-VN")} đ`;
export const formatDate = (value: string | Date) => new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "medium" }).format(new Date(value));
export const formatDateTime = (value: string | Date) => new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" }).format(new Date(value));
export const assetUrl = (value: string) => {
  if (/^https?:\/\//.test(value) || value.startsWith("data:")) return value;
  const apiBase = resolveApiBaseUrl(import.meta.env.VITE_API_URL, import.meta.env.DEV, window.location);
  const origin = apiBase.startsWith("http") ? new URL(apiBase).origin : window.location.origin;
  return `${origin}${value.startsWith("/") ? "" : "/"}${value}`;
};

export const contentAssetUrl = (value: string) => {
  if (value.startsWith("/media/") || /^https?:\/\//.test(value) || value.startsWith("data:")) return value;
  return assetUrl(value);
};
