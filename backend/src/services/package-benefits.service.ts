import type { CatalogItem, PackageCatalogItem } from "@prisma/client";
import { prisma } from "../config/prisma.js";

export const isIncludedEquipment = (name: string) => {
  const normalized = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
  return /^(?:(?:he thong|dich vu|thiet bi|dan) )?(?:am thanh|anh sang)(?: |$)/.test(normalized);
};
export const getIncludedEquipment = async () => (await prisma.catalogItem.findMany({ where: { isActive: true } })).filter((item) => isIncludedEquipment(item.name));
export const isIncludedCatalogItem = (item: { name: string; type: string }) => item.type === "FOOD" || isIncludedEquipment(item.name);
type Entry = PackageCatalogItem & { catalogItem: CatalogItem };
// Quyền lợi đọc động áp dụng cho mọi gói, không sửa giá hoặc liên kết trong database.
export const withIncludedEquipment = <T extends { id: string; packageItems: Entry[] }>(pkg: T, equipment: CatalogItem[]): T => {
  const items = pkg.packageItems.filter((item) => item.catalogItem.isActive).map((item) => ({ ...item, isRequired: item.isRequired || isIncludedCatalogItem(item.catalogItem) }));
  for (const catalogItem of equipment) if (!items.some((item) => item.catalogItemId === catalogItem.id)) items.push({ id: `included-${pkg.id}-${catalogItem.id}`, packageId: pkg.id, catalogItemId: catalogItem.id, quantity: 1, isRequired: true, catalogItem });
  return { ...pkg, packageItems: items };
};
