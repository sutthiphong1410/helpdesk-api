import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import type { Role } from "../generated/prisma/client.js";
import { createError } from "../utils/createError.js";

// ตรวจว่า login แล้วหรือยัง
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) {
    throw createError(401, "กรุณา login");
  }

  let userId: number;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: number };
    userId = payload.userId;
  } catch {
    throw createError(401, "token ไม่ถูกต้องหรือหมดอายุ");
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.isActive) {
    throw createError(401, "บัญชีนี้ใช้งานไม่ได้");
  }

  res.locals.user = user; // เก็บไว้ให้ฟังก์ชันถัดไปใช้
  next();
}

// ตรวจว่า Role นี้มีสิทธิ์หรือไม่
export function authorize(...roles: Role[]) {
  return function (req: Request, res: Response, next: NextFunction) {
    if (!roles.includes(res.locals.user.role)) {
      throw createError(403, "คุณไม่มีสิทธิ์");
    }
    next();
  };
}