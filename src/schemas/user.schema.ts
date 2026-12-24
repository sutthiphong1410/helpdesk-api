import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email());

export const loginSchema = z.object({
  email,
  password: z.string().min(1),
});

export const createUserSchema = z.object({
  email,
  password: z.string().min(8).max(72),
  name: z.string().trim().min(2),
  role: z.enum(["EMPLOYEE", "SUPPORT_AGENT", "ADMIN"]),
  departmentId: z.number().int().positive().optional(),
});