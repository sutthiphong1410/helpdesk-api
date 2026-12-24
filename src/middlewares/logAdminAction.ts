import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";

export function logAdminAction(req: Request, res: Response, next: NextFunction) {
  async function saveLog() {
    const user = res.locals.user;
    if (user?.role !== "ADMIN" || req.method === "GET" || res.statusCode >= 400) return;

    try {
      await prisma.activityLog.create({
        data: { userId: user.id, action: "ADMIN_ACTION", detail: `${req.method} ${req.originalUrl}` },
      });
    } catch (error) {
      console.error(error);
    }
  }

  res.on("finish", saveLog); // ทำงานหลังส่ง response แล้ว
  next();
}