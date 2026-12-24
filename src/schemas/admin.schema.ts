import { z } from "zod";

const role = z.enum(["EMPLOYEE", "SUPPORT_AGENT", "ADMIN"]);

export const userListSchema = z.object({ role: role.optional() });

export const updateUserSchema = z.object({
  name: z.string().trim().min(2),
  role,
  departmentId: z.number().int().positive().nullable(),
  isActive: z.boolean(),
}).partial(); // ส่งมาเฉพาะช่องที่ต้องการแก้

export const logListSchema = z.object({
  ticketId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().positive().default(1),
});