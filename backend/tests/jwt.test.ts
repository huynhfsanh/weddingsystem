import jwt from "jsonwebtoken";
import { expect, it, vi } from "vitest";
vi.mock("../src/config/env.js", () => ({ env: { JWT_SECRET: "access-test-secret-32-characters-long", JWT_REFRESH_SECRET: "refresh-test-secret-32-characters-long", JWT_EXPIRES_IN: "15m", JWT_REFRESH_EXPIRES_IN: "7d" } }));
import { signRefreshToken, signAccessToken, verifyAccessToken, verifyRefreshToken } from "../src/utils/jwt.js";
it("refresh token không trùng khi phát hành cùng một giây", () => {
  expect(signRefreshToken("staff-1")).not.toBe(signRefreshToken("staff-1"));
});
it("không dùng refresh token làm access token và ngược lại", () => {
  expect(() => verifyAccessToken(signRefreshToken("staff-1"))).toThrow();
  expect(() => verifyRefreshToken(signAccessToken("staff-1", "STAFF"))).toThrow();
});

it("token ký đúng khóa nhưng sai loại hoặc thiếu định danh vẫn bị chặn", () => {
  const accessKey = "access-test-secret-32-characters-long";
  const refreshKey = "refresh-test-secret-32-characters-long";
  expect(() => verifyAccessToken(jwt.sign({ sub: "staff-1", role: "STAFF", type: "refresh" }, accessKey, { expiresIn: "1m" }))).toThrow();
  expect(() => verifyAccessToken(jwt.sign({ role: "STAFF", type: "access" }, accessKey, { expiresIn: "1m" }))).toThrow();
  expect(() => verifyRefreshToken(jwt.sign({ sub: "staff-1", type: "access" }, refreshKey, { expiresIn: "1m" }))).toThrow();
});
