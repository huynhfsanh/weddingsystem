import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
let store: Map<string, string>; let target: EventTarget;
beforeEach(() => {
  vi.resetModules(); store = new Map([["accessToken", "old"], ["refreshToken", "refresh-old"]]); target = new EventTarget();
  vi.stubGlobal("window", Object.assign(target, { location: { protocol: "http:", hostname: "localhost" } }));
  vi.stubGlobal("localStorage", { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value), removeItem: (key: string) => store.delete(key) });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const unauthorized = (config: InternalAxiosRequestConfig) => new AxiosError("Hết hạn", "ERR_BAD_REQUEST", config, undefined, { status: 401, statusText: "Unauthorized", data: {}, headers: {}, config });
const success = (config: InternalAxiosRequestConfig) => ({ status: 200, statusText: "OK", data: { ok: true }, headers: new AxiosHeaders(), config });
it("nhiều API cùng hết hạn chỉ làm mới token một lần và đều được gửi lại", async () => {
  const refresh = vi.spyOn(axios, "post").mockResolvedValue({ data: { data: { accessToken: "new", refreshToken: "refresh-new" } } });
  const { api } = await import("./api");
  api.defaults.adapter = async (config) => { if (config.headers.Authorization === "Bearer new") return success(config); throw unauthorized(config); };
  const results = await Promise.all(Array.from({ length: 5 }, () => api.get("/attendance")));
  expect(refresh).toHaveBeenCalledOnce(); expect(results.every((result) => result.status === 200)).toBe(true);
});
it("lỗi mạng lúc refresh không xóa phiên đang lưu", async () => {
  vi.spyOn(axios, "post").mockRejectedValue(new AxiosError("Mất mạng", "ERR_NETWORK"));
  const { api } = await import("./api"); api.defaults.adapter = async (config) => { throw unauthorized(config); };
  await expect(api.get("/attendance")).rejects.toThrow("Mất mạng"); expect(store.get("refreshToken")).toBe("refresh-old");
});
it("refresh hết hạn xóa phiên và thông báo AuthContext", async () => {
  const expired = vi.fn(); target.addEventListener("session-expired", expired);
  vi.spyOn(axios, "post").mockRejectedValue(new AxiosError("Hết hạn", "ERR_BAD_REQUEST", undefined, undefined, { status: 401, statusText: "Unauthorized", data: {}, headers: {}, config: {} as InternalAxiosRequestConfig }));
  const { api } = await import("./api"); api.defaults.adapter = async (config) => { throw unauthorized(config); };
  await expect(api.get("/attendance")).rejects.toThrow(); expect(store.size).toBe(0); expect(expired).toHaveBeenCalled();
});
it("đăng nhập sai không kích hoạt refresh của tài khoản cũ", async () => {
  const refresh = vi.spyOn(axios, "post"); const { api } = await import("./api"); api.defaults.adapter = async (config) => { throw unauthorized(config); };
  await expect(api.post("/auth/login", {})).rejects.toThrow(); expect(refresh).not.toHaveBeenCalled();
});
it("refresh trả về sau khi đăng xuất không khôi phục phiên cũ", async () => {
  let finish: (value: any) => void = () => {};
  const refresh = vi.spyOn(axios, "post").mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
  const { api } = await import("./api"); api.defaults.adapter = async (config) => { throw unauthorized(config); };
  const pending = api.get("/attendance"); const rejected = expect(pending).rejects.toThrow("Phiên đăng nhập đã thay đổi");
  await vi.waitFor(() => expect(refresh).toHaveBeenCalledOnce()); store.clear();
  finish({ data: { data: { accessToken: "new", refreshToken: "refresh-new" } } });
  await rejected; expect(store.size).toBe(0);
});
