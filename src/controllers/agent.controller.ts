import type { Request, Response } from "express";
import { listSchema, assignSchema, statusSchema, resolveSchema } from "../schemas/agent.schema.js";
import { commentSchema } from "../schemas/ticket.schema.js";
import { idSchema } from "../schemas/department.schema.js";
import * as agentService from "../services/agent.service.js";

export async function getTickets(req: Request, res: Response) {
  const query = listSchema.parse(req.query);
  res.json(await agentService.findTickets(res.locals.user.id, query.status));
}

export async function getTicket(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  res.json(await agentService.findTicket(res.locals.user.id, id));
}

export async function claimTicket(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  res.json(await agentService.claimTicket(res.locals.user.id, id));
}

export async function assignTicket(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = assignSchema.parse(req.body);
  res.json(await agentService.assignTicket(res.locals.user.id, id, data.assigneeId));
}

export async function changeStatus(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = statusSchema.parse(req.body);
  res.json(await agentService.changeStatus(res.locals.user.id, id, data.status));
}

export async function replyTicket(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = commentSchema.parse(req.body);
  res.status(201).json(await agentService.replyTicket(res.locals.user.id, id, data.message));
}

export async function resolveTicket(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = resolveSchema.parse(req.body);
  res.json(await agentService.resolveTicket(res.locals.user.id, id, data.resolution));
}