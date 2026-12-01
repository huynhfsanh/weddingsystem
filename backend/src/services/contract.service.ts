import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { calculateContractPricing } from "../domain/pricing.js";
import { ApiError } from "../utils/api-error.js";
import { createCode } from "../utils/codes.js";
import { calendarDate, checkCapacity, dayRange } from "./capacity.service.js";
import { getIncludedEquipment, isIncludedCatalogItem, withIncludedEquipment } from "./package-benefits.service.js";
import { MAX_EVENTS_PER_DAY, RESERVED_CONTRACT_STATUSES } from "../domain/booking-policy.js";

export interface CreateContractInput {
  packageId: string;
  menuComboId: string;
  tableCount: number;
  setupDate: Date;
  eventDate: Date;
  hostName: string;
  hostPhone: string;
  address: string;
  formattedAddress?: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
  notes?: string;
  selectedPackageItemIds: string[];
  menuSelections?: Array<{ originalDishId: string; selectedDishId: string }>;
}

export const createContract = async (customerId: string, input: CreateContractInput) => {
  if (input.eventDate < new Date() || input.setupDate < new Date()) throw new ApiError(422, "Thời gian tổ chức và lắp đặt không được trong quá khứ.");
  const capacity = await checkCapacity(input.eventDate);
  if (!capacity.available) throw new ApiError(409, "Ngày này đã full show (đủ 3 tiệc). Vui lòng chọn ngày khác.");
  if (input.setupDate > input.eventDate) throw new ApiError(422, "Ngay lap dat phai truoc hoac bang ngay to chuc");

  const [packageRecord, menuCombo, equipment] = await Promise.all([
    prisma.weddingPackage.findFirst({ where: { id: input.packageId, isActive: true }, include: { packageItems: { include: { catalogItem: true } } } }),
    prisma.menuCombo.findFirst({ where: { id: input.menuComboId, isActive: true }, include: { dishes: { where: { isActive: true }, orderBy: { sortOrder: "asc" } } } }),
    getIncludedEquipment(),
  ]);
  if (!packageRecord) throw new ApiError(404, "Khong tim thay goi cuoi");
  const weddingPackage = withIncludedEquipment(packageRecord, equipment);
  if (!menuCombo) throw new ApiError(404, "Khong tim thay combo thuc don");
  if (!menuCombo.dishes.length) throw new ApiError(422, "Thực đơn chưa có món phục vụ. Vui lòng chọn thực đơn khác.");
  const packageItems = weddingPackage.packageItems.filter((item) => item.catalogItem.isActive);
  const selectedIds = new Set(input.selectedPackageItemIds);
  if (selectedIds.size !== input.selectedPackageItemIds.length || [...selectedIds].some((id) => !packageItems.some((item) => item.catalogItemId === id))) throw new ApiError(422, "Hang muc da chon khong thuoc goi cuoi");
  for (const item of packageItems) if (isIncludedCatalogItem(item.catalogItem)) selectedIds.add(item.catalogItemId);
  if (packageItems.some((item) => item.isRequired && !selectedIds.has(item.catalogItemId))) throw new ApiError(422, "Khong the bo hang muc bat buoc trong goi cuoi");
  const selectedPackageItems = packageItems.filter((item) => selectedIds.has(item.catalogItemId));
  const selectedOptionalItems = selectedPackageItems.filter((item) => !item.isRequired);
  const selectionMap = new Map((input.menuSelections ?? []).map((selection) => [selection.originalDishId, selection.selectedDishId]));
  if (menuCombo && [...selectionMap.keys()].some((id) => !menuCombo.dishes.some((dish) => dish.id === id))) {
    throw new ApiError(422, "Mon goc khong thuoc combo da chon");
  }
  const selectedDishIds = menuCombo?.dishes.map((dish) => selectionMap.get(dish.id) ?? dish.id) ?? [];
  const selectedDishes = selectedDishIds.length ? await prisma.menuDish.findMany({ where: { id: { in: selectedDishIds }, isActive: true, combo: { isActive: true } } }) : [];
  if (selectedDishes.length !== new Set(selectedDishIds).size) throw new ApiError(422, "Mot hoac nhieu mon thay the khong hop le");
  const menuSnapshots = menuCombo?.dishes.map((original, index) => {
    const selectedId = selectionMap.get(original.id) ?? original.id;
    const selected = selectedDishes.find((dish) => dish.id === selectedId)!;
    return { sourceDishId: selected.id, originalDishName: original.name, selectedDishName: selected.name, referenceUrl: selected.referenceUrl, imageUrl: selected.imageUrl, isReplacement: original.id !== selected.id, sortOrder: index };
  }) ?? [];
  const pricing = calculateContractPricing({
    basePrice: Number(weddingPackage.basePrice),
    standardTables: weddingPackage.standardTables,
    tableCount: input.tableCount,
    depositRate: env.DEFAULT_DEPOSIT_RATE,
    items: [
      ...selectedOptionalItems.map((item) => ({ unitPrice: Number(item.catalogItem.unitPrice), quantity: item.quantity })),
    ],
  });
  if (pricing.totalAmount <= 0) throw new ApiError(422, "Giá trị hợp đồng phải lớn hơn 0. Vui lòng liên hệ quản trị viên kiểm tra giá gói.");

  for (let attempt = 0; ; attempt++) {
    try { return await prisma.$transaction(async (tx) => {
    // Khóa cùng tài khoản trước khi kiểm tra nợ, ngăn tạo hai hợp đồng đồng thời.
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${customerId} FOR UPDATE`;
    const unpaid = await tx.weddingContract.findFirst({ where: { customerId, status: { notIn: ["CANCELLED", "REJECTED"] }, OR: [{ remainingAmount: { gt: 0 } }, { paidAmount: { lt: tx.weddingContract.fields.totalAmount } }] }, select: { contractCode: true } });
    if (unpaid) throw new ApiError(409, `Bạn cần thanh toán đủ hợp đồng ${unpaid.contractCode} trước khi đặt hợp đồng mới. Sau khi thanh toán đủ, bạn được đặt ngay, không cần chờ thêm ngày.`);
    const eventRange = dayRange(input.eventDate);
    const eventDay = calendarDate(input.eventDate);
    const dailyCapacity = await tx.dailyCapacity.upsert({
      where: { date: eventDay },
      update: { maxEvents: MAX_EVENTS_PER_DAY },
      create: { date: eventDay, maxEvents: MAX_EVENTS_PER_DAY },
    });
    const accepted = await tx.weddingContract.count({
      where: {
        eventDate: { gte: eventRange.start, lt: eventRange.end },
        status: { in: RESERVED_CONTRACT_STATUSES },
      },
    });
    if (accepted >= MAX_EVENTS_PER_DAY) throw new ApiError(409, "Ngày này đã full show (đủ 3 tiệc). Vui lòng chọn ngày khác.");

    const contractCode = createCode("HD");
    const contract = await tx.weddingContract.create({
      data: {
        contractCode,
        customerId,
        packageId: input.packageId,
        menuComboId: menuCombo?.id,
        hostName: input.hostName,
        hostPhone: input.hostPhone,
        tableCount: input.tableCount,
        setupDate: input.setupDate,
        eventDate: input.eventDate,
        address: input.address,
        formattedAddress: input.formattedAddress,
        latitude: input.latitude,
        longitude: input.longitude,
        placeId: input.placeId,
        notes: input.notes,
        pricingVersion: 2,
        subtotal: pricing.subtotal,
        totalAmount: pricing.totalAmount,
        depositRate: env.DEFAULT_DEPOSIT_RATE,
        depositAmount: pricing.depositAmount,
        remainingAmount: pricing.remainingAmount,
        items: {
          create: selectedPackageItems.map(({ catalogItem, quantity, isRequired }) => ({
            catalogItemId: catalogItem.id,
            itemName: catalogItem.name,
            itemType: catalogItem.type,
            unitPrice: isRequired ? new Prisma.Decimal(0) : catalogItem.unitPrice,
            quantity,
            lineTotal: new Prisma.Decimal(isRequired ? 0 : Number(catalogItem.unitPrice) * quantity),
          })),
        },
        menuItems: { create: menuSnapshots },
      },
      include: { items: true, menuItems: true, menuCombo: true, weddingPackage: true },
    });

    await tx.contractPayment.create({
      data: {
        contractId: contract.id,
        transactionCode: createCode("PAY"),
        transferContent: createCode("GW").replaceAll("-", ""),
        type: "DEPOSIT",
        expectedAmount: contract.depositAmount,
      },
    });
    return contract;
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 15000, maxWait: 10000 });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2034", "P2002"].includes(error.code) && attempt < 2) continue;
      throw error;
    }
  }
};
