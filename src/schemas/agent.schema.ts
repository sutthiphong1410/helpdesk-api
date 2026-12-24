import { z } from "zod";

export const listSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "WAITING_FOR_USER", "RESOLVED", "CLOSED", "CANCELLED"]).optional(),
});

export const assignSchema = z.object({
  assigneeId: z.number().int().positive(),
});

export const statusSchema = z.object({
  status: z.enum(["IN_PROGRESS", "WAITING_FOR_USER", "CLOSED"]),
});

export const resolveSchema = z.object({
  resolution: z.string().trim().min(10),
});