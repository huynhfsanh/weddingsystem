export const normalizeChat = (value: string) => value.toLocaleLowerCase("vi-VN").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim()
  .replace(/\b(?:ko|khongg|khum|hong|k0|k)\b/g, "khong")
  .replace(/\b(?:dc|duocg)\b/g, "duoc")
  .replace(/\bbn\b/g, "bao nhieu")
  .replace(/\b(?:tui|mik|minh|em)\b/g, "toi")
  .replace(/\b(?:thanks|thank you|cam on nha)\b/g, "cam on");
export const hasPhrase = (text: string, phrase: string) => (` ${normalizeChat(text)} `).includes(` ${normalizeChat(phrase)} `);

// “Gói cưới Tiết kiệm” và tên danh mục “Goi Tiet kiem” cùng một lựa chọn.
export const hasPackagePhrase = (text: string, name: string) => {
  const normalize = (value: string) => normalizeChat(value).replace(/\bgoi cuoi\b/g, "goi").replace(/\b(khong chon|bo|chon|lay|doi sang|chuyen sang)\s+goi\s+/g, "$1 ");
  const content = normalize(text), label = normalize(name);
  if ((` ${content} `).includes(` ${label} `)) return true;
  const shortName = label.replace(/^goi\s+/, "");
  return shortName !== label && ["chon", "lay", "doi sang", "chuyen sang"].some(action => (` ${content} `).includes(` ${action} ${shortName} `));
};
