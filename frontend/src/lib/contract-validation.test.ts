import { describe, expect, it } from "vitest";
import { readValidationErrors, validateContractDetails } from "./contract-validation";
const input = { packageId: "package-1", menuComboId: "menu-1", tableCount: 20, setupDate: "2099-12-19T08:00", eventDate: "2099-12-20T10:00", hostName: "Nguyễn Văn An", hostPhone: "2312344332", address: "Điện Bàn Bắc, Đà Nẵng" };
const now = new Date("2026-11-07T12:00:00Z");
describe("Tạo hợp đồng và thông báo trường sai", () => {
  it("chấp nhận số điện thoại người dùng báo lỗi và ngày từ datetime-local", () => {
    expect(validateContractDetails(input, now)).toEqual({});
  });
  it("địa chỉ ngắn và tên chỉ có khoảng trắng được chỉ rõ, không báo sai số điện thoại", () => {
    expect(validateContractDetails({ ...input, hostName: "  ", address: "abc" }, now)).toEqual({ hostName: "Tên gia chủ phải có từ 2 đến 191 ký tự.", address: "Địa chỉ tổ chức phải có từ 5 đến 191 ký tự." });
  });
  it("chỉ rõ ngày chưa đủ, ngày không tồn tại, quá khứ hoặc lắp đặt sau tổ chức", () => {
    expect(validateContractDetails({ ...input, setupDate: "" }, now)).toHaveProperty("setupDate");
    expect(validateContractDetails({ ...input, eventDate: "2099-02-30T08:00" }, now)).toHaveProperty("eventDate");
    expect(validateContractDetails({ ...input, setupDate: "2026-11-07T08:00" }, now)).toHaveProperty("setupDate", "Thời gian lắp đặt không được trong quá khứ.");
    expect(validateContractDetails({ ...input, setupDate: "2099-12-21T08:00" }, now)).toHaveProperty("setupDate", "Thời gian lắp đặt phải trước hoặc bằng thời gian tổ chức.");
  });
  it("hiển thị chi tiết fieldErrors từ phản hồi HTTP 422", () => {
    expect(readValidationErrors({ message: "Dữ liệu không hợp lệ", details: { fieldErrors: { address: ["Địa chỉ tổ chức phải có ít nhất 5 ký tự."], eventDate: ["Ngày giờ không hợp lệ."] } } })).toEqual({ address: "Địa chỉ tổ chức phải có ít nhất 5 ký tự.", eventDate: "Ngày giờ không hợp lệ." });
    expect(readValidationErrors({ message: "Mất kết nối" })).toEqual({});
  });
});
