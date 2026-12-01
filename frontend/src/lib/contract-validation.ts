export const contractFieldLabels: Record<string, string> = {
  packageId: "Gói cưới", menuComboId: "Combo thực đơn", customerId: "Khách hàng", tableCount: "Số bàn",
  setupDate: "Ngày lắp đặt", eventDate: "Ngày tổ chức", hostName: "Tên gia chủ", hostPhone: "Số điện thoại",
  address: "Địa chỉ tổ chức", formattedAddress: "Địa chỉ đầy đủ", notes: "Ghi chú", menuSelections: "Món ăn đã chọn", selectedPackageItemIds: "Hạng mục đã chọn",
};
export type ContractFormErrors = Record<string, string>;
interface ContractDetails { packageId: string; menuComboId: string; tableCount: number; setupDate: string; eventDate: string; hostName: string; hostPhone: string; address: string; notes?: string }
const localDate = (value: string) => {
  const date = new Date(`${value.length === 16 ? `${value}:00` : value}+07:00`);
  if (!Number.isFinite(date.getTime())) return null;
  const roundTrip = new Date(date.getTime() + 7 * 60 * 60_000).toISOString().slice(0, value.length);
  return roundTrip === value ? date : null;
};
export const validateContractDetails = (input: ContractDetails, now = new Date()): ContractFormErrors => {
  const errors: ContractFormErrors = {};
  if (!input.packageId) errors.packageId = "Vui lòng chọn gói cưới.";
  if (!input.menuComboId) errors.menuComboId = "Vui lòng chọn combo thực đơn.";
  if (!Number.isInteger(input.tableCount) || input.tableCount <= 0) errors.tableCount = "Số bàn phải là số nguyên lớn hơn 0.";
  if (input.hostName.trim().length < 2 || input.hostName.trim().length > 191) errors.hostName = "Tên gia chủ phải có từ 2 đến 191 ký tự.";
  if (!/^\+?\d{9,15}$/.test(input.hostPhone.trim().replace(/[\s().-]/g, ""))) errors.hostPhone = "Số điện thoại phải có 9–15 chữ số, có thể bắt đầu bằng +.";
  if (input.address.trim().length < 5 || input.address.trim().length > 191) errors.address = "Địa chỉ tổ chức phải có từ 5 đến 191 ký tự.";
  if ((input.notes?.length || 0) > 2000) errors.notes = "Ghi chú không được quá 2000 ký tự.";
  const setup = localDate(input.setupDate); const event = localDate(input.eventDate);
  if (!setup) errors.setupDate = "Vui lòng chọn đầy đủ ngày, tháng, năm và giờ lắp đặt.";
  else if (setup < now) errors.setupDate = "Thời gian lắp đặt không được trong quá khứ.";
  if (!event) errors.eventDate = "Vui lòng chọn đầy đủ ngày, tháng, năm và giờ tổ chức.";
  else if (event < now) errors.eventDate = "Thời gian tổ chức không được trong quá khứ.";
  if (setup && event && setup > event) errors.setupDate = "Thời gian lắp đặt phải trước hoặc bằng thời gian tổ chức.";
  return errors;
};
export const readValidationErrors = (data: unknown): ContractFormErrors => {
  if (!data || typeof data !== "object") return {};
  const details = (data as { details?: { fieldErrors?: unknown } }).details;
  if (!details?.fieldErrors || typeof details.fieldErrors !== "object") return {};
  return Object.fromEntries(Object.entries(details.fieldErrors).flatMap(([field, messages]) => Array.isArray(messages) && typeof messages[0] === "string" ? [[field, messages[0]]] : []));
};
