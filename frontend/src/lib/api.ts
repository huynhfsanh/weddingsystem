import axios from "axios";

import { resolveApiBaseUrl } from "./api-url";

const apiBaseUrl = resolveApiBaseUrl(import.meta.env.VITE_API_URL, import.meta.env.DEV, window.location);

export const api = axios.create({ baseURL: apiBaseUrl, timeout: 20_000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshInFlight: Promise<string> | null = null;
const expireSession = () => {
  for (const key of ["accessToken", "refreshToken", "user"]) localStorage.removeItem(key);
  window.dispatchEvent(new Event("session-expired"));
};
const refreshAccess = () => {
  if (!refreshInFlight) {
    const refreshToken = localStorage.getItem("refreshToken");
    refreshInFlight = axios.post(`${api.defaults.baseURL}/auth/refresh`, { refreshToken }, { timeout: 20_000 }).then((response) => {
      if (localStorage.getItem("refreshToken") !== refreshToken) throw new Error("Phiên đăng nhập đã thay đổi.");
      localStorage.setItem("accessToken", response.data.data.accessToken);
      localStorage.setItem("refreshToken", response.data.data.refreshToken);
      return response.data.data.accessToken as string;
    }).finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
};
api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config;
  const publicAuth = /^\/auth\/(login|register|refresh|logout|forgot-password|reset-password)(?:$|\?)/.test(original?.url || "");
  if (error.response?.status === 401 && original && !original._retry && !publicAuth) {
    original._retry = true;
    if (!localStorage.getItem("refreshToken")) { expireSession(); return Promise.reject(error); }
    try {
      const current = localStorage.getItem("accessToken");
      const token = current && original.headers.Authorization !== `Bearer ${current}` ? current : await refreshAccess();
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (reason) {
      if (axios.isAxiosError(reason) && [401, 403].includes(reason.response?.status || 0)) expireSession();
      return Promise.reject(reason);
    }
  }
  if (error.response?.status === 401 && original?._retry && !publicAuth) expireSession();
  return Promise.reject(error);
});

export const errorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) return error.response?.data?.message || "Không thể kết nối tới máy chủ.";
  return error instanceof Error ? error.message : "Đã có lỗi xảy ra.";
};
