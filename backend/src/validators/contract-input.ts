import { z } from "zod";
import { dateTimeInput } from "../utils/date-input.js";
import { phoneInput } from "./phone-input.js";

export const createContractSchema = z.object({
  customerId: z.string().optional(),
  packageId: z.string({ error: "Vui lòng chọn gói cưới." }).trim().min(1, "Vui lòng chọn gói cưới."),
  menuComboId: z.string({ error: "Vui lòng chọn combo thực đơn." }).trim().min(1, "Vui lòng chọn combo thực đơn."),
  tableCount: z.number({ error: "Vui lòng nhập số bàn hợp lệ." }).int("Số bàn phải là số nguyên.").positive("Số bàn phải lớn hơn 0."),
  setupDate: dateTimeInput,
  eventDate: dateTimeInput,
  hostName: z.string({ error: "Vui lòng nhập tên gia chủ." }).trim().min(2, "Tên gia chủ phải có ít nhất 2 ký tự.").max(191, "Tên gia chủ không được quá 191 ký tự."),
  hostPhone: phoneInput,
  address: z.string({ error: "Vui lòng nhập địa chỉ tổ chức." }).trim().min(5, "Địa chỉ tổ chức phải có ít nhất 5 ký tự.").max(191, "Địa chỉ tổ chức không được quá 191 ký tự."),
  formattedAddress: z.string().max(191, "Địa chỉ đầy đủ không được quá 191 ký tự.").optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  placeId: z.string().optional(),
  notes: z.string().max(2000, "Ghi chú không được quá 2000 ký tự.").optional(),
  selectedPackageItemIds: z.array(z.string()).default([]),
  menuSelections: z.array(z.object({ originalDishId: z.string(), selectedDishId: z.string() })).default([]),
});
