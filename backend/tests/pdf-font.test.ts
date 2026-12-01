import { createRequire } from "node:module";
import path from "node:path";
import PDFDocument from "pdfkit";
import { expect, it } from "vitest";
const fontPath = path.resolve(import.meta.dirname, "../assets/fonts/NotoSans-Regular.ttf");
it("font đóng gói chứa ký tự tiếng Việt và được nhúng vào PDF", async () => {
  const fontkit = createRequire(import.meta.url)("fontkit");
  const font = fontkit.openSync(fontPath);
  const text = "HỢP ĐỒNG TỔ CHỨC SỰ KIỆN ĐÁM CƯỚI — Nguyễn Thị Ánh, Huỳnh Trần Sơn Sanh, Điện Bàn Bắc, Đà Nẵng";
  for (const character of text) expect(font.glyphForCodePoint(character.codePointAt(0)).id, character).not.toBe(0);
  const document = new PDFDocument(); const chunks: Buffer[] = [];
  const complete = new Promise<Buffer>((resolve, reject) => { document.on("data", (chunk) => chunks.push(chunk)); document.on("end", () => resolve(Buffer.concat(chunks))); document.on("error", reject); });
  document.font(fontPath).fontSize(12).text(text); document.end();
  const result = await complete;
  expect(result.subarray(0, 5).toString()).toBe("%PDF-");
  expect(result.toString("latin1")).toContain("/FontFile2");
  expect(result.toString("latin1")).toContain("/ToUnicode");
});
