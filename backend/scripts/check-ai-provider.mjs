import { generateAdvice } from "../dist/config/ai-advice.js";
import { env } from "../dist/config/env.js";
// Chỉ gửi dữ liệu giả lập, không dùng hội thoại, hợp đồng hoặc dữ liệu khách thật.
try {
  const answer = await generateAdvice("Trả lời ngắn bằng tiếng Việt, chỉ dùng dữ liệu đầu vào; không thêm giá hay chính sách.", JSON.stringify({ DATABASE_CONTEXT: { package: "Gói thử nghiệm Rustic dùng gỗ mộc và tông xanh lá." }, question: "Gói thử nghiệm Rustic dùng chất liệu và tông màu gì?" }));
  const normalized = answer?.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() ?? "";
  if (!normalized.includes("go moc") || !normalized.includes("xanh la")) throw new Error("context");
  console.log(`Đạt API AI thật: ${env.OPENAI_MODEL}; trả lời đúng ngữ cảnh thử nghiệm.`);
} catch (error) {
  const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
  console.error(`Chưa đạt kiểm tra API AI (${status ?? "mạng/ngữ cảnh"}); không xuất key hoặc nội dung riêng.`);
  process.exitCode = 1;
}
