import { hasPhrase, normalizeChat } from "./chatbot-language.js";

interface Dish { name: string; imageUrl?: string | null; isActive?: boolean }
interface Menu { name: string; groupName: string; isActive?: boolean; dishes: Dish[] }
export interface DishQuery { terms: string[]; all: boolean; excludedTerms?: string[] }
export const isAdditionalDishRequest = (message: string) => /\b(?:them|ca .+ nua|cung|nua thi cang tot)\b/.test(normalizeChat(message));
const ingredients = [
  ["gà", "ga", "chicken"], ["tôm", "tom", "shrimp"], ["bò", "bo", "beef"], ["heo", "heo", "lon", "pork"],
  ["vịt", "vit", "duck"], ["cá", "ca", "fish"], ["mực", "muc", "squid"], ["cua", "cua", "crab"],
  ["dê", "de"], ["nghêu", "ngheu", "ngao"], ["sò", "so"], ["rau", "rau"], ["nấm", "nam"],
] as const;
const confusable: Record<string, string[]> = { "cá": ["cả", "cà"], "bò": ["bó", "bỏ", "bộ"], "dê": ["để", "đề", "dễ", "dế"], "sò": ["số", "sổ"], "nấm": ["năm", "nằm", "nắm"], "cua": ["cửa", "của"] };
const excluded = (text: string) => /\b(?:di ung|khong an|kieng|tranh|khong lay|khong muon|bo mon|an chay|khong co|khong chua|khong dung)\b/.test(text);
export const isDietaryDishRequest = (message: string) => excluded(normalizeChat(message)) && /\b(?:menu|thuc don|combo|mon|an|tom|ga|hai san|di ung)\b/.test(normalizeChat(message));
export const extractDishQuery = (message: string, dishNames: string[] = []): DishQuery | undefined => {
  const text = normalizeChat(message);
  if (excluded(text)) {
    // “Không ăn bò, chọn gà hoặc cá” có cả điều kiện tránh và lựa chọn muốn ăn.
    const clauses = message.split(/[,;]|\bnhưng\b|\bnhung\b/iu);
    const positive = clauses.find(clause => /\b(?:chon|lay|doi sang)\b/.test(normalizeChat(clause)) && !excluded(normalizeChat(clause)));
    if (!positive) return undefined;
    const query = extractDishQuery(`Menu ${positive}`, dishNames);
    if (!query) return undefined;
    const negative = clauses.filter(clause => excluded(normalizeChat(clause))).join(" ");
    const excludedTerms = ingredients.filter(([label]) => matchesTerm(negative, label)).map(([label]) => label);
    return { ...query, excludedTerms };
  }
  const foodContext = /\b(?:menu|thuc don|combo|mon|an|nguyen lieu)\b/.test(text);
  if (!foodContext && /\b(?:goi cuoi|hop dong|thanh toan|dat coc|gia goi|ngan sach|lich|ngay|hotline|so dien thoai|dia chi)\b/.test(text)) return undefined;
  const request = foodContext || /\b(?:co|muon|thich|tim|chon|con|gui|xem)\b/.test(text);
  if (!request) return undefined;
  const rawWords = message.toLocaleLowerCase("vi-VN").split(/[\s,;.!?]+/);
  const named = [...new Set(dishNames)].filter((name) => hasPhrase(text, name) && (normalizeChat(name).includes(" ") || rawWords.includes(name.toLocaleLowerCase("vi-VN"))));
  const generic = ingredients.filter(([name, ...aliases]) => {
    if (confusable[name]?.some((word) => rawWords.includes(word)) && !rawWords.includes(name) && !rawWords.includes(normalizeChat(name))) return false;
    return (foodContext || !["cá", "bò", "dê", "sò", "nấm"].includes(name) || rawWords.includes(name)) && aliases.some((alias) => hasPhrase(text, alias));
  }).map(([name]) => name);
  let terms: string[] = [...named, ...generic.filter((term) => !named.some((name) => matchesTerm(name, term)))];
  // Tìm cả món chưa được cấu hình để có thể báo không tìm thấy thay vì bịa món.
  if (!terms.length && foodContext) {
    const raw = text.match(/\bmon\s+(.+?)(?:\s+(?:khong|chua|trong|o dau|thi sao|duoc khong)\b|[?!.]|$)/)?.[1]?.trim();
    if (raw && raw.split(" ").length <= 6 && !/\b(?:gi|nao|an|thay|chinh|khai vi|trang mieng|danh|khac|the|chay|di ung|danh sach|trong|menu|do|nay|thi|cho|toi|anh|hinh|phu hop)\b/.test(raw)) terms = [raw];
  }
  if (!terms.length) return undefined;
  return { terms, all: terms.length > 1 && !/\b(?:hay|hoac)\b/.test(text) && /\b(?:va|voi|lan|ca hai)\b/.test(text) };
};
const matchesTerm = (name: string, term: string) => {
  const ingredient = ingredients.find(([label]) => normalizeChat(label) === normalizeChat(term));
  if (!ingredient) return hasPhrase(name, term);
  // Giữ dấu khi loại từ đồng âm: “bó” trong Gà bó xôi không phải nguyên liệu bò.
  const blocked = confusable[ingredient[0]] ?? [];
  const searchable = name.toLocaleLowerCase("vi-VN").normalize("NFC").split(/[^\p{L}\p{N}]+/u).filter((word) => !blocked.includes(word)).join(" ");
  return ingredient.slice(1).some((alias) => hasPhrase(searchable, alias));
};
export const searchMenuDishes = <T extends Menu>(menus: T[], query: DishQuery) => menus
  .filter((m) => m.isActive !== false)
  .filter(m => !query.excludedTerms?.some(term => m.dishes.some(d => d.isActive !== false && matchesTerm(d.name, term))))
  .map((menu) => ({ menu, dishes: menu.dishes.filter((d) => d.isActive !== false && query.terms.some((term) => matchesTerm(d.name, term))) }))
  .filter(({ dishes }) => dishes.length > 0 && (!query.all || query.terms.every((term) => dishes.some((d) => matchesTerm(d.name, term)))));
