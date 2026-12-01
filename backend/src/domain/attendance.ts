import { ApiError } from "../utils/api-error.js";
import { vietnamDateKey } from "./vietnam-time.js";
export const assertAttendanceDate = (start: Date, now: Date, staff: boolean) => {
  const workDay = vietnamDateKey(start);
  const today = vietnamDateKey(now);
  if (workDay > today || (staff && workDay !== today)) throw new ApiError(409, staff ? "Chỉ được chấm công vào đúng ngày được phân công." : "Không được xác nhận ca làm việc trong tương lai.");
};
