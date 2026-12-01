import { expect, it } from "vitest";
import { extractBudget, extractMoneyMentions, extractPackagePriceFilter } from "../src/domain/vietnamese-money.js";
import { extractNeeds } from "../src/domain/chatbot-context.js";
it.each([
  ["Tôi có 50k mỗi bàn, tổng 20 bàn", 1000000, 20, undefined],
  ["Tui muốn đặt 20 mâm, ngân sách 50 củ", 50000000, 20, undefined],
  ["Ngân sách 200 nghìn mỗi khách, 100 khách", 20000000, undefined, 100],
])("phân biệt đơn vị và từ địa phương: %s", (content, budget, tables, guests) => {
  const needs = extractNeeds([{ role: "USER", content: String(content) }], { packages: [], menus: [], optionalItems: [] });
  expect(needs.budget).toBe(budget); expect(needs.tableCount).toBe(tables); expect(needs.guestCount).toBe(guests);
});
it("giữ ngân sách mỗi bàn qua nhiều lượt và tính lại khi đổi số bàn", () => {
  const needs = extractNeeds(["Mỗi bàn 50k", "20 mâm", "Đổi thành 30 bàn"].map(content => ({ role: "USER", content })), { packages: [], menus: [], optionalItems: [] });
  expect(needs.budget).toBe(1500000); expect(needs.tableCount).toBe(30);
});
it.each([
  ["50k", 50000], ["50K", 50000], ["50 nghìn", 50000], ["50 ngàn", 50000], ["50 ngan", 50000], ["50 nghin", 50000],
  ["50.000 VNĐ", 50000], ["50,000 vnd", 50000], ["50000đ", 50000], ["50.000 đồng", 50000], ["50000₫", 50000],
  ["1,5 triệu", 1500000], ["1.5tr", 1500000], ["50tr", 50000000], ["50 triệu", 50000000],
  ["1 tỷ", 1000000000], ["1,5 tỉ", 1500000000], ["1tr5", 1500000], ["1tr50", 1500000],
  ["1 triệu 500 nghìn", 1500000], ["1tr500k", 1500000], ["2 tỷ 300 triệu", 2300000000],
  ["1.500k", 1500000], ["0,5 triệu", 500000],
  ["1 triệu rưỡi", 1500000], ["1 tỷ rưỡi", 1500000000],
])("hiểu %s là %i đồng", (text, value) => {
  expect(extractMoneyMentions(String(text)).map((m) => m.value)).toEqual([value]);
  expect(extractBudget(String(text))).toBe(value);
});
it.each(["Ngân sách: 50k", "Ngân sách của mình tầm 50 nghìn", "Mình có 50 ngàn", "Tôi chỉ có 50.000 VNĐ", "Em có khoảng 50K"])("nhận ngân sách rõ ràng: %s", (text) => expect(extractBudget(text)).toBe(50000));
it.each(["Gói này giá 50k có gì?", "Hoa trang trí 50 nghìn có đẹp không?", "Tôi đã chuyển 50 ngàn", "50k là bao nhiêu?", "Ngân sách từ 50tr đến 70tr", "50 nghìn hay 50 triệu?", "-50k", "Ngân sách - 50k", "0k", "50kabc", "abc50k", "1..500k", "999999999999999999k", "50", "20 bàn"])("không tự suy ra ngân sách: %s", (text) => expect(extractBudget(text)).toBeUndefined());
it("giữ ngày thật, không nhận số tiền có dấu chấm thành ngày", () => {
  const catalogs = { packages: [], menus: [], optionalItems: [] };
  const needs = extractNeeds([{ role: "USER", content: "Ngày 20/12/2099" }, { role: "USER", content: "Ngân sách 1.5 triệu" }], catalogs);
  expect(needs.eventDate).toBe("2099-12-20"); expect(needs.invalidDate).toBe(false); expect(needs.budget).toBe(1500000);
});
it("chỉ ghi nhận ngân sách từ người dùng và cập nhật bằng đơn vị mới", () => {
  const needs = extractNeeds([{ role: "USER", content: "50 triệu" }, { role: "ASSISTANT", content: "Ngân sách 100 tỷ" }, { role: "USER", content: "Mình có 50k" }], { packages: [], menus: [], optionalItems: [] });
  expect(needs.budget).toBe(50000);
});
it.each([
  ["tôi cần tư vấn tiệc cưới 50k trở lên", "MIN", 50000, undefined],
  ["gói cưới 50k", "MAX", undefined, 50000],
  ["gói cưới đúng 50k", "EXACT", 50000, 50000],
  ["gói cưới 50 nghìn trở xuống", "MAX", undefined, 50000],
  ["gói cưới dưới 50k", "MAX", undefined, 49999],
  ["gói cưới trên 50k", "MIN", 50001, undefined],
  ["gói cưới từ 30k đến 50k", "RANGE", 30000, 50000],
  ["ngân sách 50k trở lên", "MIN", 50000, undefined],
])("lọc giá đúng chiều: %s", (text, kind, min, max) => {
  const filter = extractPackagePriceFilter(String(text)); expect(filter).toMatchObject({ kind }); expect(filter?.min).toBe(min); expect(filter?.max).toBe(max);
});
it("giá được nhắc lại không thành bộ lọc; đổi giá mới xóa điều kiện giá cũ", () => {
  expect(extractPackagePriceFilter("Gói này giá 50k có gì?")).toBeUndefined();
  const needs = extractNeeds([{ role: "USER", content: "Tôi có 50 triệu" }, { role: "USER", content: "gói cưới 50k trở lên" }, { role: "USER", content: "gói cưới 30k" }], { packages: [], menus: [], optionalItems: [] });
  expect(needs.budget).toBeUndefined(); expect(needs.priceFilter).toEqual({ kind: "MAX", amount: 30000, max: 30000 });
});
