import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

let employee: string;
let otherEmployee: string;
let agent: string;
let categoryId: number;

async function clearDatabase() {
  // กันพลาดไปลบฐานข้อมูลจริง
  if (!process.env.DATABASE_URL?.includes("helpdesk_test")) {
    throw new Error("ต้องใช้ฐานข้อมูล helpdesk_test เท่านั้น");
  }
  await prisma.activityLog.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
}

// สร้างผู้ใช้ แล้ว login เพื่อเอา token
async function createAndLogin(email: string, role: "EMPLOYEE" | "SUPPORT_AGENT") {
  const password = await bcrypt.hash("Test@1234", 10);
  await prisma.user.create({ data: { email, name: email, password, role } });

  const res = await request(app).post("/users/login").send({ email, password: "Test@1234" });
  return res.body.token as string;
}

async function createTicket() {
  const res = await request(app)
    .post("/tickets")
    .auth(employee, { type: "bearer" })
    .send({ title: "เปิดเครื่องไม่ติด", description: "กดปุ่มแล้วไม่มีไฟขึ้นเลย", categoryId });

  expect(res.status).toBe(201);
  return res.body.id as number;
}

beforeAll(async () => {
  await clearDatabase();
  employee = await createAndLogin("emp@test.com", "EMPLOYEE");
  otherEmployee = await createAndLogin("other@test.com", "EMPLOYEE");
  agent = await createAndLogin("agent@test.com", "SUPPORT_AGENT");
  const category = await prisma.category.create({ data: { name: "Hardware" } });
  categoryId = category.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("สิทธิ์การใช้งาน", () => {
  it("ไม่ login ได้ 401", async () => {
    const res = await request(app).get("/tickets");
    expect(res.status).toBe(401);
  });

  it("Employee เข้าหน้า Admin ได้ 403", async () => {
    const res = await request(app).get("/admin/users").auth(employee, { type: "bearer" });
    expect(res.status).toBe(403);
  });

  it("ดู Ticket ของคนอื่นไม่ได้", async () => {
    const id = await createTicket();
    const res = await request(app).get(`/tickets/${id}`).auth(otherEmployee, { type: "bearer" });
    expect(res.status).toBe(404);
  });
});

describe("การทำงานของ Ticket", () => {
  it("ยกเลิก Ticket ที่ยังไม่มีคนรับได้", async () => {
    const id = await createTicket();
    const res = await request(app).patch(`/tickets/${id}/cancel`).auth(employee, { type: "bearer" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("CANCELLED");
  });

  it("รับงานแล้วยกเลิกไม่ได้ และปิดงานได้", async () => {
    const id = await createTicket();
    const url = `/agent/tickets/${id}`;

    const claim = await request(app).patch(`${url}/claim`).auth(agent, { type: "bearer" });
    expect(claim.body.status).toBe("IN_PROGRESS");

    const cancel = await request(app).patch(`/tickets/${id}/cancel`).auth(employee, { type: "bearer" });
    expect(cancel.status).toBe(400);

    const resolve = await request(app)
      .patch(`${url}/resolve`)
      .auth(agent, { type: "bearer" })
      .send({ resolution: "เปลี่ยนสายไฟใหม่ ใช้งานได้ปกติ" });
    expect(resolve.body.status).toBe("RESOLVED");

    const close = await request(app)
      .patch(`${url}/status`)
      .auth(agent, { type: "bearer" })
      .send({ status: "CLOSED" });
    expect(close.body.status).toBe("CLOSED");
  });
});