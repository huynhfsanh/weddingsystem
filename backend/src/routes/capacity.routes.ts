import { dateTimeInput } from "../utils/date-input.js";
import { Router } from "express";
import { z } from "zod";


import { asyncHandler } from "../utils/async-handler.js";
import { checkCapacity } from "../services/capacity.service.js";

const router = Router();
const dateParam = (value: unknown) => {
  const text = z.iso.date({ error: "Ngày không hợp lệ. Vui lòng dùng ngày thực theo định dạng YYYY-MM-DD." }).parse(value);
  return new Date(`${text}T00:00:00Z`);
};

router.get("/check-availability", asyncHandler(async (req, res) => {
  const date = dateTimeInput.parse(req.query.date);
  res.json({ success: true, data: await checkCapacity(date) });
}));
router.get("/:date", asyncHandler(async (req, res) => {
  res.json({ success: true, data: await checkCapacity(dateParam(req.params.date)) });
}));

export { router as capacityRouter };
