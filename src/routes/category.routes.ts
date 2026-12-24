import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { categorySchema } from "../schemas/category.schema.js";
import { authenticate, authorize } from "../middlewares/auth.js";

async function getCategories(req: Request, res: Response) {
  res.json(await prisma.category.findMany());
}

async function createCategory(req: Request, res: Response) {
  const data = categorySchema.parse(req.body);
  const category = await prisma.category.create({ data });
  res.status(201).json(category);
}

const router = Router();
router.get("/", authenticate, getCategories);
router.post("/", authenticate, authorize("ADMIN"), createCategory);

export default router;