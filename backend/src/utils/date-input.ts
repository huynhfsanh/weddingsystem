import { z } from "zod";
// Giá trị datetime-local luôn được hiểu theo giờ Việt Nam, độc lập múi giờ server.
export const dateTimeInput = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00+07:00`;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) return `${value.length === 16 ? `${value}:00` : value}+07:00`;
  return value;
}, z.union([z.date(), z.iso.datetime({ offset: true }).transform((value) => new Date(value))], { error: "Ngày giờ không hợp lệ. Vui lòng chọn đầy đủ ngày, tháng, năm và giờ." }));
