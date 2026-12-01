import type { ContractStatus } from "@prisma/client";
export const MAX_EVENTS_PER_DAY = 3;
export const RESERVED_CONTRACT_STATUSES: ContractStatus[] = ["PENDING_DEPOSIT", "DEPOSITED", "APPROVED", "IN_PROGRESS", "COMPLETED"];
