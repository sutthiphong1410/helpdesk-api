import type { Request, Response } from "express";
import { userListSchema, updateUserSchema, logListSchema } from "../schemas/admin.schema.js";
import { categorySchema } from "../schemas/category.schema.js";
import { idSchema } from "../schemas/department.schema.js";
import * as adminService from "../services/admin.service.js";

export async function getUsers(req: Request, res: Response) {
  const query = userListSchema.parse(req.query);
  res.json(await adminService.findUsers(query.role));
}

export async function updateUser(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = updateUserSchema.parse(req.body);
  res.json(await adminService.updateUser(res.locals.user.id, id, data));
}

export async function updateCategory(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = categorySchema.parse(req.body);
  res.json(await adminService.updateCategory(id, data.name));
}

export async function deleteCategory(req: Request, res: Response) {
  await adminService.deleteCategory(idSchema.parse(req.params.id));
  res.status(204).send();
}

export async function deleteDepartment(req: Request, res: Response) {
  await adminService.deleteDepartment(idSchema.parse(req.params.id));
  res.status(204).send();
}

export async function getSummary(req: Request, res: Response) {
  res.json(await adminService.getSummary());
}

export async function getLogs(req: Request, res: Response) {
  const query = logListSchema.parse(req.query);
  res.json(await adminService.findLogs(query.page, query.ticketId));
}