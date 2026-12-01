import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { publishCustomerFaqs } from "../data/customer-faqs.js";

try {
  const host = new URL(env.DATABASE_URL).hostname;
  if (!["localhost", "127.0.0.1", "[::1]", "mysql"].includes(host)) throw new Error("Chỉ chạy công cụ bổ sung FAQ trên database local hoặc MySQL nội bộ Docker.");
  const result = await publishCustomerFaqs(prisma);
  console.log(`Đã bổ sung ${result.count} FAQ khách hàng; giữ nguyên nội dung đã có và các bản Admin đã chỉnh sửa.`);
} catch { console.error("Chưa bổ sung được FAQ khách hàng. Kiểm tra kết nối database và cấu hình local."); process.exitCode = 1; }
finally { await prisma.$disconnect(); }
