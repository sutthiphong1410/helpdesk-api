import { rateLimit } from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // ช่วงเวลา 15 นาที
  limit: 10, // ผิดได้ 10 ครั้งต่อ IP
  skipSuccessfulRequests: true, // login สำเร็จไม่นับ
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "ลอง login บ่อยเกินไป กรุณารอ 15 นาที" },
});