import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { createError } from "../utils/createError.js";
import { createTicketSchema } from "../schemas/ticket.schema.js";

export async function createTicket(userId: number, data: z.infer<typeof createTicketSchema>) {
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) {
    throw createError(404, "ไม่พบหมวดหมู่");
  }

  return prisma.ticket.create({
    data: {
      ...data,
      requesterId: userId,
      activityLogs: { create: { action: "CREATE_TICKET", userId } },
    },
  });
}

export async function findMyTickets(userId: number) {
  return prisma.ticket.findMany({
    where: { requesterId: userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function findMyTicket(userId: number, ticketId: number) {
  // ใส่ requesterId ด้วย เพื่อไม่ให้ดู Ticket ของคนอื่นได้
  const ticket = await prisma.ticket.findFirst({
    where: { id: ticketId, requesterId: userId },
    include: {
      category: true,
      assignee: { select: { id: true, name: true } },
      comments: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { id: true, name: true, role: true } } },
      },
    },
  });

  if (!ticket) {
    throw createError(404, "ไม่พบ Ticket");
  }
  return ticket;
}

export async function replyTicket(userId: number, ticketId: number, message: string) {
  const ticket = await findMyTicket(userId, ticketId);

  if (ticket.status === "CLOSED" || ticket.status === "CANCELLED") {
    throw createError(400, "Ticket นี้ปิดแล้ว ตอบกลับไม่ได้");
  }

  // ถ้าเจ้าหน้าที่รอคำตอบอยู่ ให้กลับไปเป็นกำลังดำเนินการ
  const status = ticket.status === "WAITING_FOR_USER" ? "IN_PROGRESS" : ticket.status;

  return prisma.ticket.update({
    where: { id: ticketId },
    data: {
      status,
      comments: { create: { message, userId } },
      activityLogs: { create: { action: "REPLY", userId } },
    },
  });
}

export async function cancelTicket(userId: number, ticketId: number) {
  const ticket = await findMyTicket(userId, ticketId);

  if (ticket.status !== "OPEN" || ticket.assigneeId !== null) {
    throw createError(400, "ยกเลิกได้เฉพาะ Ticket ที่ยังไม่มีเจ้าหน้าที่รับงาน");
  }

  return prisma.ticket.update({
    // ใส่เงื่อนไขซ้ำ กันกรณีมีคนรับงานในจังหวะเดียวกัน
    where: { id: ticketId, status: "OPEN", assigneeId: null },
    data: {
      status: "CANCELLED",
      activityLogs: { create: { action: "CANCEL_TICKET", userId } },
    },
  });
}