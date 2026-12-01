import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { env } from "../dist/config/env.js";
import { prisma } from "../dist/config/prisma.js";
import { createContract } from "../dist/services/contract.service.js";
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(env.DATABASE_URL).hostname)) throw new Error("Chỉ kiểm tra database local.");
const originalTransaction = prisma.$transaction.bind(prisma);
const rollback = new Error("ROLLBACK_PACKAGE_BUNDLE_QA");
const qaIds = []; let qaCustomerId;
try {
  const [pkg, menus, customer] = await Promise.all([
    prisma.weddingPackage.findFirst({ where: { isActive: true }, include: { packageItems: { include: { catalogItem: true } } } }),
    prisma.menuCombo.findMany({ where: { isActive: true }, orderBy: { pricePerTable: "asc" }, take: 100 }),
    prisma.role.findUnique({ where: { code: "CUSTOMER" } }),
  ]);
  assert.ok(pkg && menus.length && customer, "Cần gói, combo và vai trò Customer."); const qaCustomer = await prisma.user.create({ data: { fullName: "QA trọn gói rollback", email: `qa-bundle-${randomUUID()}@example.test`, passwordHash: "qa-no-login", roleId: customer.id } }); qaCustomerId = qaCustomer.id;
  prisma.$transaction = async (fn, options) => {
    let result;
    try {
      await originalTransaction(async (tx) => {
        result = await fn(tx);
        qaIds.push(result.id);
        assert.equal(result.pricingVersion, 2);
        assert.equal(Number(result.totalAmount), Math.round(Number(pkg.basePrice)));
        assert.equal(Number(result.depositAmount), Math.round(Number(result.totalAmount) * env.DEFAULT_DEPOSIT_RATE / 100));
        assert.ok(result.items.every((item) => Number(item.lineTotal) === 0));
        const payment = await tx.contractPayment.findFirst({ where: { contractId: result.id } });
        assert.equal(Number(payment.expectedAmount), Number(result.depositAmount));
        throw rollback;
      }, options);
    } catch (error) { if (error !== rollback) throw error; }
    return result;
  };
  for (const menu of [menus[0], menus.at(-1)]) await createContract(qaCustomerId, {
    packageId: pkg.id, menuComboId: menu.id, tableCount: pkg.standardTables,
    setupDate: new Date("2099-12-19T08:00:00+07:00"), eventDate: new Date("2099-12-20T10:00:00+07:00"),
    hostName: "QA trọn gói rollback", hostPhone: "0900000000", address: "Địa chỉ kiểm thử không lưu",
    selectedPackageItemIds: pkg.packageItems.filter((i) => i.isRequired && i.catalogItem.isActive).map((i) => i.catalogItemId),
  });
  prisma.$transaction = originalTransaction;
  assert.equal(await prisma.weddingContract.count({ where: { id: { in: qaIds } } }), 0);
  assert.equal(await prisma.contractPayment.count({ where: { contractId: { in: qaIds } } }), 0);
  console.log("Đạt tạo hợp đồng và cọc bằng MySQL thật với hai lựa chọn combo: tổng bằng giá gói, hạng mục đã gồm ghi 0 phụ thu. Mọi giao dịch QA đã rollback; không tạo thanh toán thật hoặc sửa hợp đồng cũ.");
} finally { prisma.$transaction = originalTransaction; if (qaCustomerId) await prisma.user.delete({ where: { id: qaCustomerId } }); await prisma.$disconnect(); }
