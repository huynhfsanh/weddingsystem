import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
const input = z.object({ email: z.string().email(), password: z.string().min(12), fullName: z.string().min(2) }).parse({ email: process.env.BOOTSTRAP_ADMIN_EMAIL, password: process.env.BOOTSTRAP_ADMIN_PASSWORD, fullName: process.env.BOOTSTRAP_ADMIN_NAME || "Quản trị viên" });
try {
  await prisma.$transaction(async (tx) => {
    for (const [code, name] of [["ADMIN", "Quản trị viên"], ["STAFF", "Nhân viên"], ["CUSTOMER", "Khách hàng"]] as const) await tx.role.upsert({ where: { code }, update: {}, create: { code, name } });
    const role = await tx.role.findUniqueOrThrow({ where: { code: "ADMIN" } });
    if (await tx.user.findUnique({ where: { email: input.email } })) throw new Error("Email đã tồn tại. Không thay mật khẩu hoặc quyền của tài khoản cũ.");
    await tx.user.create({ data: { email: input.email, fullName: input.fullName, roleId: role.id, passwordHash: await bcrypt.hash(input.password, 12) } });
  }, { timeout: 15000 });
  console.log("Đã tạo tài khoản Admin đầu tiên; không tạo hoặc đặt lại tài khoản demo.");
} finally { await prisma.$disconnect(); }
