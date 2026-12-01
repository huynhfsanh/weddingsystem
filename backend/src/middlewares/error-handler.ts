import { MulterError } from "multer";
import type { ErrorRequestHandler, RequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { ApiError } from "../utils/api-error.js";

export const notFound: RequestHandler = (req, _res, next) => {
  next(new ApiError(404, `Khong tim thay ${req.method} ${req.originalUrl}`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ApiError) {
    res.status(error.statusCode).json({ success: false, message: error.message, details: error.details });
    return;
  }

  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ success: false, message: "Nội dung JSON không hợp lệ." }); return;
  }
  if (error instanceof MulterError) {
    res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 422).json({ success: false, message: error.code === "LIMIT_FILE_SIZE" ? "Tệp vượt dung lượng cho phép." : "Tệp tải lên không hợp lệ." }); return;
  }
  if (error instanceof Prisma.PrismaClientInitializationError) {
    res.status(503).json({ success: false, message: "Không thể kết nối cơ sở dữ liệu. Vui lòng thử lại sau." }); return;
  }
  if (error instanceof ZodError) {
    res.status(422).json({ success: false, message: "Dữ liệu không hợp lệ. Vui lòng kiểm tra các trường được báo lỗi.", details: error.flatten() });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2034") {
      res.status(409).json({ success: false, message: "Dữ liệu vừa được cập nhật bởi thao tác khác. Vui lòng tải lại và thử lại." });
      return;
    }
    const status = error.code === "P2002" ? 409 : error.code === "P2025" ? 404 : 400;
    res.status(status).json({ success: false, message: "Khong the xu ly du lieu", code: error.code });
    return;
  }

  console.error(error);
  res.status(500).json({ success: false, message: "He thong dang gap su co. Vui long thu lai sau." });
};
