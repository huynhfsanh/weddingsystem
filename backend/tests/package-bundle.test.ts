import { beforeEach, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ $queryRaw: vi.fn(), weddingPackage: { findFirst: vi.fn() }, menuCombo: { findFirst: vi.fn() }, menuDish: { findMany: vi.fn() }, catalogItem: { findMany: vi.fn() }, dailyCapacity: { upsert: vi.fn() }, weddingContract: { fields: { totalAmount: "totalAmount" }, findFirst: vi.fn(), count: vi.fn(), create: vi.fn() }, contractPayment: { create: vi.fn() } }));
vi.mock("../src/config/prisma.js", () => ({ prisma: { ...db, $transaction: (fn: any) => fn(db) } }));
vi.mock("../src/config/env.js", () => ({ env: { DEFAULT_DEPOSIT_RATE: 50, DEFAULT_CAPACITY_PER_DAY: 3 } }));
vi.mock("../src/services/capacity.service.js", () => ({ checkCapacity: vi.fn().mockResolvedValue({ available: true }), dayRange: () => ({ start: new Date("2099-12-20"), end: new Date("2099-12-21") }), calendarDate: () => new Date("2099-12-20") }));
import { createContract } from "../src/services/contract.service.js";
import { isIncludedEquipment, withIncludedEquipment } from "../src/services/package-benefits.service.js";
const sound = { id: "sound", name: "Âm thanh", isActive: true, type: "SERVICE", unitPrice: 3000000 };
const light = { id: "light", name: "Anh sang", isActive: true, type: "EQUIPMENT", unitPrice: 2000000 };
const flowers = { id: "flowers", name: "Hoa trang trí", isActive: true, type: "DECORATION", unitPrice: 1000000 };
const input = { packageId: "p", menuComboId: "menu-a", tableCount: 20, setupDate: new Date("2099-12-19"), eventDate: new Date("2099-12-20"), hostName: "Khách kiểm thử", hostPhone: "0900000000", address: "Địa chỉ kiểm thử", selectedPackageItemIds: [] as string[] };
it("không đặt được combo đang bật nhưng chưa có món", async () => {
  db.menuCombo.findFirst.mockResolvedValueOnce({ id: "empty", dishes: [] });
  await expect(createContract("owner", input)).rejects.toMatchObject({ statusCode: 422 });
  expect(db.weddingContract.create).not.toHaveBeenCalled();
});
beforeEach(() => {
  vi.clearAllMocks();
  db.weddingContract.findFirst.mockResolvedValue(null);
  db.weddingPackage.findFirst.mockResolvedValue({ id: "p", basePrice: 20000000, standardTables: 20, packageItems: [{ id: "link", catalogItemId: "sound", catalogItem: sound, quantity: 1, isRequired: false }, { id: "flower-link", catalogItemId: "flowers", catalogItem: flowers, quantity: 2, isRequired: false }] });
  db.catalogItem.findMany.mockResolvedValue([sound, light, flowers]);
  db.menuCombo.findFirst.mockImplementation(async ({ where }) => ({ id: where.id, pricePerTable: where.id === "menu-a" ? 500000 : 9000000, dishes: [{ id: "dish-1", name: "Mon test" }] }));
  db.menuDish.findMany.mockResolvedValue([{ id: "dish-1", name: "Món kiểm thử" }]);
  db.dailyCapacity.upsert.mockResolvedValue({ maxEvents: 3 }); db.weddingContract.count.mockResolvedValue(0);
  db.weddingContract.create.mockImplementation(async ({ data }) => ({ ...data, id: "contract-test" }));
});
it.each(["menu-a", "menu-b"])("combo %s không cộng giá/bàn, âm thanh cũ tùy chọn và ánh sáng mới đều miễn phụ thu", async (menuComboId) => {
  const result = await createContract("owner", { ...input, menuComboId });
  expect(result.totalAmount).toBe(20000000); expect(result.depositAmount).toBe(10000000);
  expect(db.weddingContract.create.mock.calls[0]![0].data.pricingVersion).toBe(2);
  const rows = db.weddingContract.create.mock.calls[0]![0].data.items.create;
  expect(rows.map((r: any) => r.catalogItemId).sort()).toEqual(["light", "sound"]);
  for (const row of rows) { expect(Number(row.unitPrice)).toBe(0); expect(Number(row.lineTotal)).toBe(0); }
  expect(db.contractPayment.create.mock.calls[0]![0].data.expectedAmount).toBe(10000000);
});
it("tùy chọn khác vẫn tính theo cấu hình; thay số bàn vẫn đổi giá gói", async () => { const r = await createContract("owner", { ...input, tableCount: 25, selectedPackageItemIds: ["flowers", "sound"] }); expect(r.totalAmount).toBe(27000000); expect(r.depositAmount).toBe(13500000); });
it("không chấp nhận hạng mục ngoài gói để né kiểm tra", async () => { await expect(createContract("owner", { ...input, selectedPackageItemIds: ["foreign"] })).rejects.toMatchObject({ statusCode: 422 }); expect(db.weddingContract.create).not.toHaveBeenCalled(); });
it("quyền lợi của mọi gói có âm thanh/ánh sáng, không thêm trùng", () => { const p = { id: "p", packageItems: [{ id: "old", catalogItemId: sound.id, catalogItem: sound, quantity: 2, isRequired: false }] } as any; const result = withIncludedEquipment(p, [sound, light] as any); expect(result.packageItems).toHaveLength(2); expect(result.packageItems.every((i: any) => i.isRequired)).toBe(true); expect(p.packageItems[0].isRequired).toBe(false); });
it.each(["Âm thanh", "Am thanh", "Hệ thống ánh sáng", "Dàn âm thanh"])("nhận diện quyền lợi %s", (name) => expect(isIncludedEquipment(name)).toBe(true));
it("không coi hoa là âm thanh/ánh sáng miễn phụ thu", () => expect(isIncludedEquipment("Hoa trang trí")).toBe(false));
it("hạng mục FOOD cũ cũng không bị cộng lại ngoài combo", async () => { const p = await db.weddingPackage.findFirst(); p.packageItems.push({ id: "food-link", catalogItemId: "food", quantity: 20, isRequired: false, catalogItem: { id: "food", name: "Đồ ăn và thức uống", type: "FOOD", unitPrice: 2000000, isActive: true } }); const result = await createContract("owner", input); expect(result.totalAmount).toBe(20000000); const food = db.weddingContract.create.mock.calls[0]![0].data.items.create.find((item: any) => item.catalogItemId === "food"); expect(Number(food.lineTotal)).toBe(0); });
it("chặn đặt tiếp nếu hợp đồng trước còn nợ và khóa theo tài khoản trước kiểm tra", async () => { db.weddingContract.findFirst.mockResolvedValue({ contractCode: "HD-OLD" }); await expect(createContract("owner", input)).rejects.toMatchObject({ statusCode: 409, message: expect.stringContaining("thanh toán đủ hợp đồng HD-OLD") }); expect(db.$queryRaw).toHaveBeenCalled(); expect(db.weddingContract.create).not.toHaveBeenCalled(); });
it("đủ 3 tiệc thì không tạo tiệc thứ tư, kể cả maxEvents cũ lớn hơn 3", async () => { db.weddingContract.count.mockResolvedValueOnce(3); db.dailyCapacity.upsert.mockResolvedValueOnce({ maxEvents: 20 }); await expect(createContract("owner", input)).rejects.toMatchObject({ statusCode: 409, message: expect.stringContaining("full show") }); expect(db.weddingContract.create).not.toHaveBeenCalled(); expect(db.dailyCapacity.upsert).toHaveBeenCalledWith(expect.objectContaining({ update: { maxEvents: 3 } })); });
