import type { Request, Response } from "express";
import { createTicketSchema, commentSchema } from "../schemas/ticket.schema.js";
import { idSchema } from "../schemas/department.schema.js";
import * as ticketService from "../services/ticket.service.js";

export async function createTicket(req: Request, res: Response) {
  const data = createTicketSchema.parse(req.body);
  const ticket = await ticketService.createTicket(res.locals.user.id, data);
  res.status(201).json(ticket);
}

export async function getMyTickets(req: Request, res: Response) {
  res.json(await ticketService.findMyTickets(res.locals.user.id));
}

export async function getMyTicket(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  res.json(await ticketService.findMyTicket(res.locals.user.id, id));
}

export async function replyTicket(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = commentSchema.parse(req.body);
  const ticket = await ticketService.replyTicket(res.locals.user.id, id, data.message);
  res.status(201).json(ticket);
}

export async function cancelTicket(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  res.json(await ticketService.cancelTicket(res.locals.user.id, id));
}