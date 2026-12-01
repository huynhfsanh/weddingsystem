import { describe, expect, it } from "vitest";
import { resolveApiBaseUrl } from "./api-url";
const location = { protocol: "http:", hostname: "192.168.1.20" };
describe("Cấu hình API theo môi trường", () => {
  it("development không cấu hình hoặc đường tương đối dùng backend local", () => {
    expect(resolveApiBaseUrl(undefined, true, location)).toBe("http://192.168.1.20:4000/api");
    expect(resolveApiBaseUrl("/api", true, location)).toBe("http://192.168.1.20:4000/api");
  });
  it("giữ cổng backend được chỉ định khi thay hostname localhost", () => {
    expect(resolveApiBaseUrl("http://localhost:4011/api", true, location)).toBe("http://192.168.1.20:4011/api");
  });
  it("production giữ nguyên API cấu hình và hỗ trợ cùng origin", () => {
    expect(resolveApiBaseUrl("https://api.example.test/api", false, location)).toBe("https://api.example.test/api");
    expect(resolveApiBaseUrl(undefined, false, location)).toBe("/api");
  });
});
