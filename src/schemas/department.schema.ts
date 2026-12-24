import { z } from "zod";

export const departmentSchema = z.object({
  name: z.string().trim().min(2, "ชื่อแผนกต้องมีอย่างน้อย 2 ตัวอักษร"),
});

// id จาก URL เป็นข้อความ จึงต้องแปลงเป็นตัวเลข
export const idSchema = z.coerce.number().int().positive();