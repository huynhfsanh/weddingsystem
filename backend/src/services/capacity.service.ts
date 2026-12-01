import { vietnamDayRange as dayRange, vietnamCalendarDate as calendarDate } from "../domain/vietnam-time.js";
import { prisma } from "../config/prisma.js";
import { MAX_EVENTS_PER_DAY, RESERVED_CONTRACT_STATUSES } from "../domain/booking-policy.js";

export { vietnamDayRange as dayRange, vietnamCalendarDate as calendarDate } from "../domain/vietnam-time.js";
export const checkCapacity = async (date: Date, excludeContractId?: string) => {
  const { start, end } = dayRange(date);
  const dateKey = calendarDate(date);
  const accepted = await prisma.weddingContract.count({
      where: {
        eventDate: { gte: start, lt: end },
        status: { in: RESERVED_CONTRACT_STATUSES },
        ...(excludeContractId ? { id: { not: excludeContractId } } : {}),
      },
    });
  const maximum = MAX_EVENTS_PER_DAY;
  return { date: dateKey, maximum, accepted, remaining: Math.max(0, maximum - accepted), available: accepted < maximum };
};
