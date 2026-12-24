import type { Request, Response } from "express";
import { loginSchema, createUserSchema } from "../schemas/user.schema.js";
import * as userService from "../services/user.service.js";

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  const token = await userService.login(data.email, data.password);
  res.json({ token });
}

export async function createUser(req: Request, res: Response) {
  const data = createUserSchema.parse(req.body);
  const user = await userService.createUser(data);
  res.status(201).json(user);
}