import { createHmac, timingSafeEqual } from "node:crypto";
const equal = (a: string, b: string) => Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const canonical = (input: unknown): unknown => {
  if (Array.isArray(input)) return input.map(canonical);
  if (input === null || typeof input !== "object") return input;
  return Object.fromEntries(Object.entries(input).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([key, value]) => [key, canonical(value)]));
};
export const verifyCasso = (body: unknown, version: "legacy" | "v2", secret: string | undefined, token?: string, signature?: string) => {
  if (!secret) return false;
  if (version === "legacy") return Boolean(token && equal(token, secret));
  const match = /^t=(\d+),v1=([a-f0-9]{128})$/.exec(signature || "");
  if (!match || !Number.isSafeInteger(Number(match[1]))) return false;
  const message = `${Number(match[1])}.${JSON.stringify(canonical(body))}`;
  return equal(createHmac("sha512", secret).update(message).digest("hex"), match[2]!);
};
export const transferMatches = (description: string, reference: string) => {
  const normalize = (value: string) => value.toUpperCase().replace(/\s+/g, " ").trim();
  const text = normalize(description); const code = normalize(reference);
  if (!code) return false;
  let index = text.indexOf(code);
  while (index !== -1) {
    const before = text[index - 1]; const after = text[index + code.length];
    if ((!before || !/[A-Z0-9]/.test(before)) && (!after || !/[A-Z0-9]/.test(after))) return true;
    index = text.indexOf(code, index + 1);
  }
  return false;
};
export const validTransferAmount = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value > 0 && value <= 999_999_999_999;
