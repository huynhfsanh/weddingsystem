import assert from "node:assert/strict";
import path from "node:path";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env"), quiet: true });
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(process.env.DATABASE_URL || "").hostname)) throw new Error("Chỉ kiểm thử database local.");
const { signAccessToken } = await import("../dist/utils/jwt.js");
const base = process.env.SMOKE_API_URL || "http://localhost:4000/api";
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(base).hostname)) throw new Error("Chỉ kiểm thử API local.");
const db = new PrismaClient();
const get = (route, token) => fetch(`${base}${route}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
try {
  assert.equal((await get("/health")).status, 200);
  assert.equal((await get("/attendance?month=11&year=2026")).status, 401);
  for (const role of ["ADMIN", "STAFF", "CUSTOMER"]) {
    const user = await db.user.findFirst({ where: { role: { code: role }, status: "ACTIVE" } });
    assert.ok(user, `Cần tài khoản ${role} để kiểm thử`);
    const token = signAccessToken(user.id, role, user.tokenVersion);
    const response = await get("/attendance?month=11&year=2026&staffId=not-my-id", token);
    assert.equal(response.status, role === "CUSTOMER" ? 403 : 200);
    if (role === "STAFF") {
      const body = await response.json();
      assert.ok(body.data.every((row) => row.staff.id === user.id));
      assert.ok(body.data.every((row) => !("wageAmount" in row)));
    }
    assert.equal((await get("/payments/transactions", token)).status, role === "ADMIN" ? 200 : 403);
    console.log(`Đạt smoke HTTP + MySQL cho vai trò ${role}`);
  }
  assert.equal((await get("/payroll")).status, 404);
  console.log("Đạt health, yêu cầu đăng nhập, phạm vi Staff và vô hiệu API lương. Không tạo/sửa/xóa dữ liệu nghiệp vụ.");
} finally { await db.$disconnect(); }
