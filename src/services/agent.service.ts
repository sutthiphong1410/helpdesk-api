import { prisma } from "../lib/prisma.js";
import { createError } from "../utils/createError.js";
import type { TicketStatus } from "../generated/prisma/client.js";

export async function findTickets(agentId: number, status?: TicketStatus) {
  return prisma.ticket.findMany({
    where: { status, OR: [{ assigneeId: null }, { assigneeId: agentId }] },
    orderBy: { createdAt: "desc" },
  });
}

export async function findTicket(agentId: number, ticketId: number) {
  const ticket = await prisma.ticket.findFirst({
    where: { id: ticketId, OR: [{ assigneeId: null }, { assigneeId: agentId }] },
    include: {
      category: true,
      requester: { select: { id: true, name: true, email: true } },
      comments: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!ticket) {
    throw createError(404, "ไม่พบ Ticket");
  }
  return ticket;
}

// ใช้ตรวจว่าเป็นงานของเราจริง
async function findOwnTicket(agentId: number, ticketId: number) {
  const ticket = await findTicket(agentId, ticketId);

  if (ticket.assigneeId !== agentId) {
    throw createError(403, "กรุณารับงานนี้ก่อน");
  }
  if (ticket.status === "CLOSED" || ticket.status === "CANCELLED") {
    throw createError(400, "Ticket นี้ปิดแล้ว");
  }
  return ticket;
}

export async function claimTicket(agentId: number, ticketId: number) {
  const ticket = await findTicket(agentId, ticketId);

  if (ticket.status !== "OPEN" || ticket.assigneeId !== null) {
    throw createError(400, "รับงานนี้ไม่ได้");
  }

  return prisma.ticket.update({
    where: { id: ticketId, status: "OPEN", assigneeId: null },
    data: {
      assigneeId: agentId,
      status: "IN_PROGRESS",
      activityLogs: { create: { action: "CLAIM_TICKET", userId: agentId } },
    },
  });
}

export async function assignTicket(agentId: number, ticketId: number, assigneeId: number) {
  await findOwnTicket(agentId, ticketId);

  const assignee = await prisma.user.findFirst({
    where: { id: assigneeId, role: "SUPPORT_AGENT", isActive: true },
  });
  if (!assignee) {
    throw createError(404, "ไม่พบเจ้าหน้าที่");
  }

  return prisma.ticket.update({
    where: { id: ticketId },
    data: {
      assigneeId,
      activityLogs: {
        create: { action: "ASSIGN_TICKET", detail: `มอบหมายให้ ${assignee.name}`, userId: agentId },
      },
    },
  });
}

export async function changeStatus(agentId: number, ticketId: number, status: TicketStatus) {
  const ticket = await findOwnTicket(agentId, ticketId);

  // สถานะปัจจุบัน → สถานะที่เปลี่ยนไปได้
  const allowed: Record<string, string[]> = {
    IN_PROGRESS: ["WAITING_FOR_USER"],
    WAITING_FOR_USER: ["IN_PROGRESS"],
    RESOLVED: ["CLOSED", "IN_PROGRESS"],
  };

  if (!allowed[ticket.status]?.includes(status)) {
    throw createError(400, `เปลี่ยนจาก ${ticket.status} เป็น ${status} ไม่ได้`);
  }

  return prisma.ticket.update({
    where: { id: ticketId },
    data: {
      status,
      activityLogs: {
        create: { action: "CHANGE_STATUS", detail: `${ticket.status} → ${status}`, userId: agentId },
      },
    },
  });
}

export async function replyTicket(agentId: number, ticketId: number, message: string) {
  await findOwnTicket(agentId, ticketId);

  return prisma.ticket.update({
    where: { id: ticketId },
    data: {
      comments: { create: { message, userId: agentId } },
      activityLogs: { create: { action: "REPLY", userId: agentId } },
    },
  });
}

export async function resolveTicket(agentId: number, ticketId: number, resolution: string) {
  const ticket = await findOwnTicket(agentId, ticketId);

  if (ticket.status === "RESOLVED") {
    throw createError(400, "Ticket นี้แก้ไขแล้ว");
  }

  return prisma.ticket.update({
    where: { id: ticketId },
    data: {
      resolution,
      status: "RESOLVED",
      activityLogs: { create: { action: "RESOLVE_TICKET", userId: agentId } },
    },
  });
}