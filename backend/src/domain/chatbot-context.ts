import { z } from "zod";
import { vietnamDateKey } from "./vietnam-time.js";
import { extractBudget, extractMoneyMentions, extractPackagePriceFilter, extractUnitBudget, type PackagePriceFilter } from "./vietnamese-money.js";
import { matchChatbotExample } from "./chatbot-examples.js";

import { normalizeChat, hasPhrase, hasPackagePhrase } from "./chatbot-language.js";
import { extractDishQuery, isDietaryDishRequest, isAdditionalDishRequest, type DishQuery } from "./chatbot-menu-search.js";
export { normalizeChat, hasPhrase } from "./chatbot-language.js";
export const HISTORY_DAYS = 30;
export const HISTORY_LIMIT = 40;
export interface HistoryMessage { role: string; content: string; createdAt?: Date | string }
export interface CustomerNeeds {
  source: "USER";
  budget?: number;
  unitBudget?: { amount: number; unit: "TABLE" | "GUEST"; filter?: PackagePriceFilter };
  priceFilter?: PackagePriceFilter;
  tableCount?: number;
  guestCount?: number;
  eventDate?: string;
  invalidDate?: boolean;
  location?: string;
  style?: string;
  packageName?: string;
  menuName?: string;
  dishRequest?: string;
  dishQuery?: DishQuery;
  contractCode?: string;
  optionalItems: string[];
  specialRequests: string[];
}
export const boundedHistory = (messages: HistoryMessage[], now = new Date()) => messages.filter((m) => !m.createdAt || new Date(m.createdAt).getTime() >= now.getTime() - HISTORY_DAYS * 86400000).slice(-HISTORY_LIMIT).map((m) => ({ ...m, content: m.content.slice(0, 2000) }));

export const extractNeeds = (messages: HistoryMessage[], catalogs: { packages: string[]; menus: string[]; optionalItems: string[]; styles?: string[]; dishes?: string[] }, now = new Date()): CustomerNeeds => {
  const needs: CustomerNeeds = { source: "USER", optionalItems: [], specialRequests: [] };
  for (const message of boundedHistory(messages, now)) {
    if (message.role.toUpperCase() !== "USER") continue;
    const text = normalizeChat(message.content);
    const raw = message.content;
    if (matchChatbotExample(raw)?.topic === "DIETARY") needs.specialRequests.push(`Yêu cầu ăn chay/dị ứng cần xác minh: ${raw}`);
    const budget = extractBudget(raw);
    const priceFilter = extractPackagePriceFilter(raw);
    const unitBudget = extractUnitBudget(raw);
    if (budget !== undefined) { needs.budget = budget; needs.priceFilter = undefined; needs.unitBudget = undefined; }
    if (priceFilter) { needs.priceFilter = priceFilter; needs.budget = undefined; needs.unitBudget = undefined; }
    if (unitBudget) { needs.unitBudget = { ...unitBudget, filter: priceFilter }; needs.budget = undefined; needs.priceFilter = undefined; }
    const tables = text.match(/\b(\d+)\s*(?:ban|mam)\b/);
    const guests = text.match(/\b(\d+)\s*(?:khach|nguoi)\b/);
    if (tables && +tables[1]! > 0 && +tables[1]! <= 1000) needs.tableCount = +tables[1]!;
    if (guests && +guests[1]! > 0 && +guests[1]! <= 10000) needs.guestCount = +guests[1]!;
    for (const style of [...new Set(["Rustic", "Hiện đại", "Truyền thống", "VIP", "Tiết kiệm", ...(catalogs.styles ?? [])])]) if (hasPhrase(text, style)) needs.style = style;
    for (const name of catalogs.packages) if (hasPackagePhrase(raw, name)) {
      if (hasPackagePhrase(raw, `khong chon ${name}`) || hasPackagePhrase(raw, `bo ${name}`)) {
        if (needs.packageName === name) needs.packageName = undefined;
      } else needs.packageName = name;
    }
    const dishQuery = extractDishQuery(raw, catalogs.dishes);
    if (dishQuery) {
      needs.dishQuery = isAdditionalDishRequest(raw) && needs.dishQuery && !dishQuery.excludedTerms?.length
        ? { ...needs.dishQuery, terms: [...new Set([...needs.dishQuery.terms, ...dishQuery.terms])], all: true }
        : dishQuery;
      needs.dishRequest = raw;
    } else if (isDietaryDishRequest(raw)) { needs.dishRequest = undefined; needs.dishQuery = undefined; }
    const menuText = text.replace(/\b(thuc don|menu|combo) so (\d+)\b/g, "$1 $2");
    for (const name of catalogs.menus) if (hasPhrase(menuText, name)) needs.menuName = hasPhrase(menuText, `bo ${name}`) || hasPhrase(menuText, `khong chon ${name}`) ? undefined : name;
    for (const name of catalogs.optionalItems) {
      if (hasPhrase(text, name)) {
        if ([`bo ${normalizeChat(name)}`, `khong chon ${normalizeChat(name)}`, `khong lay ${normalizeChat(name)}`].some((p) => hasPhrase(text, p))) needs.optionalItems = needs.optionalItems.filter((item) => item !== name);
        else if (!needs.optionalItems.includes(name)) needs.optionalItems.push(name);
      }
    }
    const location = raw.match(/(?:địa điểm|dia diem|địa chỉ|dia chi|tổ chức tại|to chuc tai)\s*[:：]?\s*([^.!?\n]{3,160})/i);
    if (location) needs.location = location[1]!.trim();
    if (hasPhrase(text, "an chay") && !needs.specialRequests.includes("Ăn chay")) needs.specialRequests.push("Ăn chay");
    if (/di ung|tranh nguyen lieu|khong an/.test(text)) needs.specialRequests.push(raw.slice(0, 300));
    if (/(?:yeu cau|luu y|ghi chu)\b/.test(text)) needs.specialRequests.push(raw.slice(0, 300));
    needs.specialRequests = [...new Set(needs.specialRequests)].slice(-5);
    const code = raw.match(/\b(?:GW|HD|HĐ)[-–][\p{L}\p{N}]+(?:[-–][\p{L}\p{N}]+)*\b/iu);
    if (code) needs.contractCode = code[0].replace(/–/g, "-").toUpperCase();
    const iso = raw.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
    const money = extractMoneyMentions(raw);
    const local = [...raw.matchAll(/\b(\d{1,2})[/.](\d{1,2})(?:[/.](\d{4}))?\b/g)].find((match) => !money.some((m) => match.index >= m.start && match.index < m.end));
    if (iso || local) {
      const key = iso ? `${iso[1]}-${iso[2]}-${iso[3]}` : local?.[3] ? `${local[3]}-${local[2]!.padStart(2, "0")}-${local[1]!.padStart(2, "0")}` : undefined;
      needs.invalidDate = !key || !z.iso.date().safeParse(key).success || key < vietnamDateKey(now);
      needs.eventDate = needs.invalidDate ? undefined : key;
    } else if (needs.eventDate && /\b(?:hom sau|ngay ke tiep|ngay tiep theo)\b/.test(text)) {
      const next = new Date(`${needs.eventDate}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      needs.eventDate = next.toISOString().slice(0, 10);
    }
  }
  if (needs.unitBudget) {
    const count = needs.unitBudget.unit === "TABLE" ? needs.tableCount : needs.guestCount;
    if (count) {
      needs.budget = needs.unitBudget.amount * count;
      const filter = needs.unitBudget.filter;
      needs.priceFilter = filter ? { ...filter, amount: filter.amount * count, ...(filter.min === undefined ? {} : { min: filter.min * count }), ...(filter.max === undefined ? {} : { max: filter.max * count }) } : undefined;
    }
  }
  return needs;
};
