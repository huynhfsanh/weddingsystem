export const normalizeChat = (value: string) => value.toLocaleLowerCase("vi-VN").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim()
  .replace(/\b(?:ko|khongg|khum|hong|k0|k)\b/g, "khong")
  .replace(/\b(?:dc|duocg)\b/g, "duoc")
  .replace(/\bbn\b/g, "bao nhieu")
  .replace(/\b(?:tui|mik|minh|em)\b/g, "toi")
  .replace(/\b(?:thanks|thank you|cam on nha)\b/g, "cam on");
export const hasPhrase = (text: string, phrase: string) => (` ${normalizeChat(text)} `).includes(` ${normalizeChat(phrase)} `);
