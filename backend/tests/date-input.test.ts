import { describe, expect, it } from "vitest";
import { dateTimeInput } from "../src/utils/date-input.js";
describe("Đầu vào ngày giờ", () => {
  it("datetime-local và ngày trần hiểu theo +07:00", () => {
    expect(dateTimeInput.parse("2026-11-07T08:00").toISOString()).toBe("2026-11-07T01:00:00.000Z");
    expect(dateTimeInput.parse("2026-11-07").toISOString()).toBe("2026-11-06T17:00:00.000Z");
  });
  it("giữ thời điểm ISO có múi giờ, chặn ngày không tồn tại và null", () => {
    expect(dateTimeInput.parse("2026-11-07T08:00:00Z").toISOString()).toBe("2026-11-07T08:00:00.000Z");
    for (const value of ["2026-02-30T08:00", "", null, "abc"]) expect(dateTimeInput.safeParse(value).success).toBe(false);
  });
});
