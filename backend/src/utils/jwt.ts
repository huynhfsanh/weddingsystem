import { randomUUID } from "node:crypto";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { RoleCode } from "@prisma/client";
import { env } from "../config/env.js";

export interface AccessTokenPayload {
  sub: string;
  role: RoleCode;
  type: "access";
  tokenVersion?: number;
}

const accessOptions: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] };
const refreshOptions: SignOptions = { expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions["expiresIn"] };

export const signAccessToken = (userId: string, role: RoleCode, tokenVersion = 0) =>
  jwt.sign({ sub: userId, role, type: "access", tokenVersion }, env.JWT_SECRET, { ...accessOptions, jwtid: randomUUID() });

export const signRefreshToken = (userId: string) =>
  jwt.sign({ sub: userId, type: "refresh" }, env.JWT_REFRESH_SECRET, { ...refreshOptions, jwtid: randomUUID() });

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  if (typeof payload === "string" || payload.type !== "access" || typeof payload.sub !== "string" || !payload.sub || !["ADMIN", "STAFF", "CUSTOMER"].includes(payload.role) || typeof payload.exp !== "number") throw new Error("Access token không hợp lệ.");
  if (payload.tokenVersion !== undefined && (!Number.isInteger(payload.tokenVersion) || payload.tokenVersion < 0)) throw new Error("Phiên token không hợp lệ.");
  return payload as unknown as AccessTokenPayload;
};
export const verifyRefreshToken = (token: string): { sub: string; type: "refresh"; exp: number } => {
  const payload = jwt.verify(token, env.JWT_REFRESH_SECRET, { algorithms: ["HS256"] });
  if (typeof payload === "string" || payload.type !== "refresh" || typeof payload.sub !== "string" || !payload.sub || typeof payload.exp !== "number") throw new Error("Refresh token không hợp lệ.");
  return payload as { sub: string; type: "refresh"; exp: number };
};
