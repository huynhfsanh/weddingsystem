import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { env } from "../dist/config/env.js";
import { prisma } from "../dist/config/prisma.js";
import { createContract } from "../dist/services/contract.service.js";
if (!["localhost","127.0.0.1","[::1]"].includes(new URL(env.DATABASE_URL).hostname)) throw new Error("Chỉ kiểm thử database local.");
const qaUsers = []; const qaContracts = []; const qaDates = [];
const unique = randomUUID();
try {
  const role = await prisma.role.findUniqueOrThrow({ where: { code: "CUSTOMER" } });
  const pkg = await prisma.weddingPackage.findFirstOrThrow({ where: { isActive:true, basePrice:{gt:0} }, include: { packageItems: { include:{catalogItem:true} } } });
  const menu = await prisma.menuCombo.findFirstOrThrow({ where:{isActive:true} });
  for(let i=0;i<5;i++){const user=await prisma.user.create({data:{fullName:"QA đặt tiệc đồng thời",email:`qa-booking-${unique}-${i}@example.test`,passwordHash:"qa-no-login",roleId:role.id}});qaUsers.push(user.id);}
  // Dùng ngày tương lai chưa có hợp đồng để tránh ảnh hưởng dữ liệu thật.
  const day = `2298-12-${String(1 + Math.floor(Math.random()*20)).padStart(2,"0")}`;
  const day2 = "2299-12-27";
  for(const d of [day,day2]){assert.equal(await prisma.weddingContract.count({where:{eventDate:{gte:new Date(`${d}T00:00:00+07:00`),lt:new Date(new Date(`${d}T00:00:00+07:00`).getTime()+86400000)}}}),0);assert.equal(await prisma.dailyCapacity.count({where:{date:new Date(`${d}T00:00:00Z`)}}),0);qaDates.push(new Date(`${d}T00:00:00Z`));}
  const input = d => ({ packageId:pkg.id,menuComboId:menu.id,tableCount:pkg.standardTables,setupDate:new Date(`${d}T08:00:00+07:00`),eventDate:new Date(`${d}T10:00:00+07:00`),hostName:"QA không lưu",hostPhone:"0900000000",address:"Địa chỉ QA",selectedPackageItemIds:pkg.packageItems.filter(i=>i.isRequired&&i.catalogItem.isActive).map(i=>i.catalogItemId) });
  const results = await Promise.allSettled(qaUsers.slice(0,4).map(id=>createContract(id,input(day))));
  for(const r of results)if(r.status==="fulfilled")qaContracts.push(r.value.id);
  assert.equal(results.filter(r=>r.status==="fulfilled").length,3);
  const blocked=results.find(r=>r.status==="rejected");assert.equal(blocked.reason.statusCode,409);assert.match(blocked.reason.message,/full show/);
  const same = await Promise.allSettled([createContract(qaUsers[4],input(day2)),createContract(qaUsers[4],input(day2))]);
  for(const r of same)if(r.status==="fulfilled")qaContracts.push(r.value.id);
  assert.equal(same.filter(r=>r.status==="fulfilled").length,1);
  assert.match(same.find(r=>r.status==="rejected").reason.message,/thanh toán đủ/);
  const first=same.find(r=>r.status==="fulfilled").value;
  // Mô phỏng đủ tiền chỉ trên hợp đồng QA, không gọi ngân hàng hay gửi thông báo.
  await prisma.weddingContract.update({where:{id:first.id},data:{paidAmount:first.totalAmount,remainingAmount:0}});
  const next=await createContract(qaUsers[4],input(day2));qaContracts.push(next.id);
  console.log("Đạt MySQL thật: 4 yêu cầu cùng ngày chỉ 3 thành công; cùng khách gửi đồng thời chỉ 1 thành công; thanh toán đủ được đặt lại ngay.");
} finally {
  if(qaUsers.length){await prisma.weddingContract.deleteMany({where:{customerId:{in:qaUsers},customer:{email:{startsWith:`qa-booking-${unique}-`}}}});await prisma.user.deleteMany({where:{id:{in:qaUsers},email:{startsWith:`qa-booking-${unique}-`}}});}
  if(qaDates.length)await prisma.dailyCapacity.deleteMany({where:{date:{in:qaDates}}});
  await prisma.$disconnect();
}
