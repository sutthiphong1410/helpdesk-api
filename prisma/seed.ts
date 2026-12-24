import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";
import type { Role } from "../src/generated/prisma/client.js";

// สร้างบัญชี ถ้ามีอยู่แล้วให้รีเซ็ตกลับเป็นค่าตัวอย่าง
async function saveUser(email: string, name: string, role: Role, plainPassword: string, departmentId: number) {
  const password = await bcrypt.hash(plainPassword, 10);
  const data = { name, role, password, departmentId, isActive: true };

  return prisma.user.upsert({
    where: { email },
    update: data,
    create: { email, ...data },
  });
}

async function saveDepartment(name: string) {
  return prisma.department.upsert({ where: { name }, update: {}, create: { name } });
}

async function saveCategory(name: string) {
  return prisma.category.upsert({ where: { name }, update: {}, create: { name } });
}

async function main() {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error("กรุณาตั้ง ADMIN_PASSWORD");
  }

  const it = await saveDepartment("IT");
  const hr = await saveDepartment("HR");
  const hardware = await saveCategory("Hardware");
  const software = await saveCategory("Software");
  await saveCategory("Network");

  await saveUser("admin@company.com", "Admin", "ADMIN", adminPassword, it.id);
  await saveUser("agent@company.com", "Agent One", "SUPPORT_AGENT", "Demo@1234", it.id);
  const employee = await saveUser("emp@company.com", "Employee One", "EMPLOYEE", "Demo@1234", hr.id);

  // ใส่ Ticket ตัวอย่างเฉพาะตอนที่ยังไม่มี Ticket
  const count = await prisma.ticket.count();
  if (count === 0) {
    await prisma.ticket.createMany({
      data: [
        { title: "คอมพิวเตอร์เปิดไม่ติด", description: "กดปุ่มเปิดแล้วไม่มีไฟขึ้น", categoryId: hardware.id, requesterId: employee.id, priority: "HIGH" },
        { title: "เปิดโปรแกรมบัญชีไม่ได้", description: "ขึ้นข้อความ error ตอนเปิดโปรแกรม", categoryId: software.id, requesterId: employee.id },
      ],
    });
  }
}

await main();
await prisma.$disconnect();