const formatter = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" });
export const vietnamDateKey = (date: Date) => {
  const parts = formatter.formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
};
export const vietnamDayRange = (date: Date) => {
  const start = new Date(`${vietnamDateKey(date)}T00:00:00+07:00`);
  return { start, end: new Date(start.getTime() + 86_400_000) };
};
export const vietnamCalendarDate = (date: Date) => new Date(`${vietnamDateKey(date)}T00:00:00Z`);
