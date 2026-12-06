// Chuẩn hóa trước khi nhận ý định; giữ dấu phân cách số và vị trí trong câu gốc.
const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
const scales: Record<string, number> = { k: 1000, nghin: 1000, ngan: 1000, tr: 1000000, trieu: 1000000, cu: 1000000, ty: 1000000000, ti: 1000000000, d: 1, dong: 1, vnd: 1, "₫": 1 };
export interface MoneyMention { value: number; start: number; end: number }
export interface PackagePriceFilter { kind: "EXACT" | "MIN" | "MAX" | "AROUND" | "RANGE"; amount: number; min?: number; max?: number }
const numericValue = (text: string) => {
  if (/^\d{1,3}(?:[.,]\d{3})+$/.test(text)) return Number(text.replace(/[.,]/g, ""));
  if (/^\d+(?:[.,]\d{1,2})?$/.test(text)) return Number(text.replace(",", "."));
  return NaN;
};
export const extractMoneyMentions = (message: string): MoneyMention[] => {
  const text = normalize(message);
  const pattern = /(\d[\d.,]*)\s*(nghin|ngan|trieu|tr|cu|ty|ti|vnd|dong|k|d|₫)(?![a-z])/g;
  const mentions: Array<MoneyMention & { scale: number }> = [];
  for (const match of text.matchAll(pattern)) {
    const start = match.index;
    if (start > 0 && /[a-z0-9.,-]/.test(text[start - 1]!) && mentions.at(-1)?.end !== start) continue;
    if (text.slice(0, start).trimEnd().endsWith("-")) continue;
    const scale = scales[match[2]!]!;
    let value = numericValue(match[1]!) * scale;
    let end = start + match[0].length;
    // 1tr5 = 1,5 triệu; không biến "1 triệu 20 bàn" thành 1,2 triệu.
    const fraction = text.slice(end).match(/^(\d{1,3})(?=$|[\s,;.!?])/);
    if (fraction && scale >= 1000) { value += Number(fraction[1]) * scale / 10 ** fraction[1]!.length; end += fraction[1]!.length; }
    const half = text.slice(end).match(/^\s+ruoi\b/);
    if (half && scale >= 1000) { value += scale / 2; end += half[0].length; }
    value = Math.round(value * 100) / 100;
    if (!Number.isSafeInteger(value) || value <= 0) continue;
    const previous = mentions.at(-1);
    // 1 triệu 500 nghìn / 1tr500k: cộng các phần giảm đơn vị; dấu phẩy/range là các giá trị riêng.
    if (previous && previous.scale > scale && /^\s*$/.test(text.slice(previous.end, start))) {
      const total = previous.value + value;
      if (Number.isSafeInteger(total)) { previous.value = total; previous.end = end; previous.scale = scale; }
    } else mentions.push({ value, start, end, scale });
  }
  return mentions.map(({ scale: _scale, ...mention }) => mention);
};

export const extractBudget = (message: string): number | undefined => {
  const text = normalize(message);
  const amounts = extractMoneyMentions(message);
  // Nhiều số tiền khác nhau/range cần làm rõ, không tự lấy cận dưới hay cận trên.
  if (amounts.length !== 1) return undefined;
  const amount = amounts[0]!;
  const before = text.slice(0, amount.start).trim();
  const after = text.slice(amount.end);
  if (/\b(?:la bao nhieu|la may|bang bao nhieu|nghia la|tuc la)\b/.test(after)) return undefined;
  const explicit = /(?:ngan sach|kinh phi|budget|du tru|tai chinh)(?:\s+(?:ca tiec|ca dam|toan bo tiec|tong tiec|cua|toi|minh|em|la|tam|khoang|toi da|duoi|chi|co))*\s*[:=]?\s*$/.test(before)
    || /(?:toi|minh|em|bon minh|vo chong minh)\s+(?:co|chi co|du kien chi|chi duoc|muon chi)(?:\s+(?:tam|khoang|toi da|duoi))*\s*$/.test(before)
    || /^(?:toi da|duoi|khoang|tam)\s*$/.test(before);
  return explicit || before === "" ? amount.value : undefined;
};

export const extractPackagePriceFilter = (message: string): PackagePriceFilter | undefined => {
  const text = normalize(message);
  const amounts = extractMoneyMentions(message);
  if (!amounts.length || amounts.length > 2) return undefined;
  // Không lấy một giá đang được nhắc lại/tiền đã chuyển làm điều kiện tìm gói.
  if (/\b(?:da chuyen|da tra|da thanh toan|hoan tien|tien coc|dat coc)\b/.test(text)) return undefined;
  const first = amounts[0]!;
  const before = text.slice(0, first.start).trim();
  const after = text.slice(first.end).trim();
  const search = /(?:tu van|bao gia|tim|chon|muon|can|co)\b.*\b(?:goi|tiec)\b/.test(before)
    || /^(?:goi(?: cuoi)?|tiec(?: cuoi)?)(?:\s+(?:gia|tam|khoang|tu|tren|duoi|toi da|it nhat|toi thieu|dung|chinh xac))*$/.test(before);
  const comparative = /^(?:tro len|tro xuong|do lai)\b/.test(after) || /\b(?:tu|tren|duoi|toi da|it nhat|toi thieu)\s*$/.test(before);
  if (!search && !((before === "" || /\b(?:ngan sach|kinh phi)\b/.test(before)) && comparative)) return undefined;
  if (/\b(?:gia|tri gia)\s*$/.test(before) && /\b(?:co gi|gom gi|gom nhung gi|co nhung gi)\b/.test(after)) return undefined;
  if (amounts.length === 2) {
    const second = amounts[1]!;
    if (!/\b(?:den|toi)\b/.test(text.slice(first.end, second.start)) || first.value > second.value) return undefined;
    return { kind: "RANGE", amount: first.value, min: first.value, max: second.value };
  }
  if (/^tro len\b/.test(after) || /\b(?:tu|it nhat|toi thieu)\s*$/.test(before)) return { kind: "MIN", amount: first.value, min: first.value };
  if (/^(?:tro xuong|do lai)\b/.test(after) || /\btoi da\s*$/.test(before)) return { kind: "MAX", amount: first.value, max: first.value };
  if (/\btren\s*$/.test(before)) return { kind: "MIN", amount: first.value, min: first.value + 1 };
  if (/\bduoi\s*$/.test(before)) return { kind: "MAX", amount: first.value, max: first.value - 1 };
  if (/\b(?:tam|khoang)\s*$/.test(before)) return { kind: "AROUND", amount: first.value };
  if (/\b(?:dung|chinh xac|bang)\s*$/.test(before)) return { kind: "EXACT", amount: first.value, min: first.value, max: first.value };
  return { kind: "MAX", amount: first.value, max: first.value };
};

export const extractUnitBudget = (message: string): { amount: number; unit: "TABLE" | "GUEST" } | undefined => {
  const amounts = extractMoneyMentions(message);
  if (amounts.length !== 1) return undefined;
  const mention = amounts[0]!; const text = normalize(message);
  const after = text.slice(mention.end).trim(); const before = text.slice(0, mention.start).trim();
  const unit = after.match(/^(?:\/\s*(?:1\s*)?|(?:moi|mot|1)\s+)(ban|mam|khach|nguoi|suat)\b/)?.[1]
    ?? before.match(/(?:moi|mot)\s+(ban|mam|khach|nguoi|suat)\s*(?:la|gia|tam|khoang|:)?\s*$/)?.[1];
  return unit ? { amount: mention.value, unit: ["ban", "mam"].includes(unit) ? "TABLE" : "GUEST" } : undefined;
};
