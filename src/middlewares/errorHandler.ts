import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client.js";

export function errorHandler(error: any, req: Request, res: Response, next: NextFunction) {
  // ข้อมูลไม่ผ่านการตรวจของ Zod
  if (error instanceof z.ZodError) {
    res.status(400).json({ message: "ข้อมูลไม่ถูกต้อง", errors: z.flattenError(error) });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // P2002 = ข้อมูลซ้ำ
    if (error.code === "P2002") {
      res.status(409).json({ message: "มีข้อมูลนี้อยู่แล้ว" });
      return;
    }
    // P2025 = ไม่พบข้อมูล
    if (error.code === "P2025") {
      res.status(404).json({ message: "ไม่พบข้อมูล" });
      return;
    }
  }

  if (error.status) {
    res.status(error.status).json({ message: error.message });
    return;
  }

  console.error(error);
  res.status(500).json({ message: "เกิดข้อผิดพลาดในระบบ" });
}