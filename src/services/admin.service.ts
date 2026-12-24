import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { createError } from "../utils/createError.js";
import { updateUserSchema } from "../schemas/admin.schema.js";
import type { Role } from "../generated/prisma/client.js";

export async function findUsers(role?: Role) {
  return prisma.user.findMany({
    where: { role },
    omit: { password: true },
    include: { department: true, _count: { select: { assignedTickets: true } } },
    orderBy: { id: "asc" },
  });
}

export async function updateUser(adminId: number, userId: number, data: z.infer<typeof updateUserSchema>) {
  if (adminId === userId && (data.isActive === false || (data.role && data.role !== "ADMIN"))) {
    throw createError(400, "ปิดบัญชีหรือลดสิทธิ์ตัวเองไม่ได้");
  }

  const user = await prisma.user.update({ where: { id: userId }, data, omit: { password: true } });

  // ถ้าเจ้าหน้าที่ถูกปิดบัญชีหรือเปลี่ยน Role ต้องจัดการงานที่ค้าง
  if (!user.isActive || user.role !== "SUPPORT_AGENT") {
    await prisma.$transaction([
      prisma.ticket.updateMany({
        where: { assigneeId: userId, status: { in: ["IN_PROGRESS", "WAITING_FOR_USER"] } },
        data: { assigneeId: null, status: "OPEN" },
      }),
      prisma.ticket.updateMany({
        where: { assigneeId: userId, status: "RESOLVED" },
        data: { status: "CLOSED" },
      }),
    ]);
  }

  return user;
}

export async function updateCategory(id: number, name: string) {
  return prisma.category.update({ where: { id }, data: { name } });
}

export async function deleteCategory(id: number) {
  const count = await prisma.ticket.count({ where: { categoryId: id } });
  if (count > 0) throw createError(400, "ลบไม่ได้ เพราะมี Ticket ใช้หมวดหมู่นี้");

  await prisma.category.delete({ where: { id } });
}

export async function deleteDepartment(id: number) {
  const count = await prisma.user.count({ where: { departmentId: id } });
  if (count > 0) throw createError(400, "ลบไม่ได้ เพราะมีผู้ใช้ในแผนกนี้");

  await prisma.department.delete({ where: { id } });
}

export async function getSummary() {
  const total = await prisma.ticket.count();
  const byStatus = await prisma.ticket.groupBy({ by: ["status"], _count: true });
  const byPriority = await prisma.ticket.groupBy({ by: ["priority"], _count: true });
  const byCategory = await prisma.category.findMany({
    include: { _count: { select: { tickets: true } } },
  });

  return { total, byStatus, byPriority, byCategory };
}

export async function findLogs(page: number, ticketId?: number) {
  return prisma.activityLog.findMany({
    where: { ticketId },
    include: { user: { select: { id: true, name: true, role: true } } },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * 20,
    take: 20, // หน้าละ 20 รายการ
  });
}