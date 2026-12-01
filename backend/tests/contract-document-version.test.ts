import { expect, it } from "vitest";
import { contractDocumentHash } from "../src/services/contract-document.service.js";
const snapshot = { id: "c", contractCode: "HD-TEST", customerId: "owner", packageId: "p", menuComboId: "m", hostName: "Khách thử", hostPhone: "0900000000", tableCount: 20, setupDate: new Date("2099-12-19"), eventDate: new Date("2099-12-20"), address: "Địa chỉ thử", formattedAddress: null, totalAmount: 20000000, depositRate: 50, depositAmount: 10000000, items: [], menuItems: [] };
it("hợp đồng cũ mặc định version 1 giữ nguyên hash chữ ký", () => expect(contractDocumentHash({ ...snapshot, pricingVersion: 1 })).toBe(contractDocumentHash(snapshot)));
it("hợp đồng trọn gói mới đưa phiên bản chính sách giá vào hash", () => expect(contractDocumentHash({ ...snapshot, pricingVersion: 2 })).not.toBe(contractDocumentHash({ ...snapshot, pricingVersion: 1 })));
it("quyết toán hư hại và tiền đã nhận không đổi hash nội dung hợp đồng đã ký", () => {
  const after = { ...snapshot, damageAmount: 500000, remainingAmount: 10500000, paidAmount: 10000000, handedOverAt: new Date() };
  expect(contractDocumentHash(after)).toBe(contractDocumentHash(snapshot));
});
