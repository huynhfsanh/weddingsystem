import { randomBytes } from "node:crypto";
export const createCode = (prefix: string) => {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = randomBytes(6).toString("hex").toUpperCase();
  return `${prefix}-${date}-${suffix}`;
};
