import { z } from "zod";

export const createTicketSchema = z.object({
  title: z.string().trim().min(5).max(150),
  description: z.string().trim().min(10),
  categoryId: z.number().int().positive(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
});

export const commentSchema = z.object({
  message: z.string().trim().min(1),
});