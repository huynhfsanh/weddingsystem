import { expect, it } from "vitest";
import { extractDishQuery, searchMenuDishes } from "../src/domain/chatbot-menu-search.js";
const menus = [
  { name: "A", groupName: "Menu", dishes: [{ name: "Tôm hấp", imageUrl: "https://example.test/tom.jpg" }] },
  { name: "B", groupName: "Menu", dishes: [{ name: "Gà nướng" }] },
  { name: "C", groupName: "Menu", dishes: [{ name: "Gà bó xôi" }, { name: "Tôm sốt me" }] },
  { name: "Ẩn", groupName: "Menu", isActive: false, dishes: [{ name: "Tôm rang" }] },
  { name: "Món ẩn", groupName: "Menu", dishes: [{ name: "Gà hấp", isActive: false }] },
];
it.each(["Menu có gà hay tôm không?", "Thực đơn có món gà hoặc tôm không?", "menu co ga hay tom ko?"])("tìm món theo một trong hai nguyên liệu: %s", (q) => {
  const query = extractDishQuery(q)!; expect(query.all).toBe(false);
  expect(searchMenuDishes(menus, query).map((m) => m.menu.name)).toEqual(["A", "B", "C"]);
});
it.each(["Thực đơn có cả gà và tôm không?", "Menu có gà lẫn tôm không?"])("cả hai phải cùng combo: %s", (q) => expect(searchMenuDishes(menus, extractDishQuery(q)!).map((m) => m.menu.name)).toEqual(["C"]));
it("ưu tiên đúng tên món thay vì mọi món cùng loại", () => {
  const query = extractDishQuery("Có món gà bó xôi không?", menus.flatMap((m) => m.dishes.map((d) => d.name)))!;
  expect(searchMenuDishes(menus, query).map((m) => m.menu.name)).toEqual(["C"]);
});
it("giữ cả tên món cụ thể và nguyên liệu khác trong cùng câu", () => {
  const query = extractDishQuery("Menu có gà bó xôi và tôm không?", menus.flatMap((m) => m.dishes.map((d) => d.name)))!;
  expect(query.terms).toEqual(["Gà bó xôi", "tôm"]); expect(query.all).toBe(true);
  expect(searchMenuDishes(menus, query).map((m) => m.menu.name)).toEqual(["C"]);
});
it("món chưa có trả kết quả rỗng để backend không bịa", () => {
  const query = extractDishQuery("Có món tiramisu không?")!; expect(query.terms).toEqual(["tiramisu"]); expect(searchMenuDishes(menus, query)).toEqual([]);
});
it.each(["Tôi dị ứng tôm", "Không ăn tôm thì chọn menu nào?", "Menu không có tôm", "Thực đơn không chứa hải sản", "Tôi kiêng món gà", "Menu ăn chay nào phù hợp?", "Cho xem các món khác", "Tôi muốn xem số hotline", "Ngày năm sau còn lịch không?", "Cả hai gói gồm gì?"])("không hiểu sai thành tìm món muốn ăn: %s", (q) => expect(extractDishQuery(q)).toBeUndefined());
