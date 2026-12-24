import type { Request, Response } from "express";
import { departmentSchema, idSchema } from "../schemas/department.schema.js";
import * as departmentService from "../services/department.service.js";

export async function getDepartments(req: Request, res: Response) {
  const departments = await departmentService.findAllDepartments();
  res.json(departments);
}

export async function createDepartment(req: Request, res: Response) {
  const data = departmentSchema.parse(req.body);
  const department = await departmentService.createDepartment(data.name);
  res.status(201).json(department);
}

export async function updateDepartment(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = departmentSchema.parse(req.body);
  const department = await departmentService.updateDepartment(id, data.name);
  res.json(department);
}