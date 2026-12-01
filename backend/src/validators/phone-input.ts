import { z } from "zod";
export const phoneInput = z.string().trim().transform(value => value.replace(/[\s().-]/g, "")).pipe(z.string().regex(/^\+?\d{9,15}$/, "Số điện thoại phải có từ 9 đến 15 chữ số, có thể bắt đầu bằng dấu +."));
export const optionalPhoneInput = z.preprocess(value => value === "" || value === undefined ? null : value, phoneInput.nullable()).optional();
