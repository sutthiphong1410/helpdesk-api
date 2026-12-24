import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { createError } from "../utils/createError.js";
import { createUserSchema } from "../schemas/user.schema.js";

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    throw createError(401, "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw createError(401, "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
  }

  return jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: "1d" });
}

export async function createUser(data: z.infer<typeof createUserSchema>) {
  const password = await bcrypt.hash(data.password, 10);

  return prisma.user.create({
    data: { ...data, password },
    omit: { password: true }, // ไม่ส่งรหัสผ่านกลับไป
  });
}