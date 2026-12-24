import { z } from "zod";
import { loginSchema, createUserSchema } from "../schemas/user.schema.js";
import { departmentSchema } from "../schemas/department.schema.js";
import { categorySchema } from "../schemas/category.schema.js";
import { createTicketSchema, commentSchema } from "../schemas/ticket.schema.js";
import { assignSchema, statusSchema, resolveSchema } from "../schemas/agent.schema.js";
import { updateUserSchema } from "../schemas/admin.schema.js";

// สร้างเอกสารของ API 1 เส้น
function endpoint(tag: string, summary: string, body?: z.ZodType, query: string[] = []) {
  const doc: Record<string, any> = {
    tags: [tag],
    summary,
    parameters: query.map((name) => ({ name, in: "query", schema: { type: "string" } })),
    responses: {
      "2XX": { description: "สำเร็จ" },
      "4XX": { description: "ข้อมูลผิด หรือไม่มีสิทธิ์" },
    },
  };

  if (body) {
    const schema = z.toJSONSchema(body, { target: "openapi-3.0", io: "input" });
    doc.requestBody = { required: true, content: { "application/json": { schema } } };
  }

  return doc;
}

// API ที่มี {id} ใน URL
function withId(doc: Record<string, any>) {
  const id = { name: "id", in: "path", required: true, schema: { type: "integer" } };
  return { ...doc, parameters: [id, ...doc.parameters] };
}

export const swaggerDocument = {
  openapi: "3.0.3",
  info: { title: "Helpdesk API", version: "1.0.0" },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/health": { get: { ...endpoint("System", "ตรวจสอบ server"), security: [] } },
    "/health/db": { get: { ...endpoint("System", "ตรวจสอบฐานข้อมูล"), security: [] } },

    "/users/login": { post: { ...endpoint("Auth", "Login", loginSchema), security: [] } },
    "/users": { post: endpoint("Admin", "สร้างผู้ใช้", createUserSchema) },

    "/departments": {
      get: endpoint("Master Data", "ดูแผนก"),
      post: endpoint("Master Data", "เพิ่มแผนก (Admin)", departmentSchema),
    },
    "/departments/{id}": { put: withId(endpoint("Master Data", "แก้ไขแผนก (Admin)", departmentSchema)) },
    "/categories": {
      get: endpoint("Master Data", "ดูหมวดหมู่"),
      post: endpoint("Master Data", "เพิ่มหมวดหมู่ (Admin)", categorySchema),
    },

    "/tickets": {
      get: endpoint("Employee", "ดู Ticket ของฉัน"),
      post: endpoint("Employee", "สร้าง Ticket", createTicketSchema),
    },
    "/tickets/{id}": { get: withId(endpoint("Employee", "ดูรายละเอียด Ticket")) },
    "/tickets/{id}/comments": { post: withId(endpoint("Employee", "ตอบกลับเจ้าหน้าที่", commentSchema)) },
    "/tickets/{id}/cancel": { patch: withId(endpoint("Employee", "ยกเลิก Ticket")) },

    "/agent/tickets": { get: endpoint("Agent", "ดู Ticket ที่เกี่ยวข้อง", undefined, ["status"]) },
    "/agent/tickets/{id}": { get: withId(endpoint("Agent", "ดูรายละเอียด Ticket")) },
    "/agent/tickets/{id}/claim": { patch: withId(endpoint("Agent", "รับงาน")) },
    "/agent/tickets/{id}/assign": { patch: withId(endpoint("Agent", "มอบหมายงาน", assignSchema)) },
    "/agent/tickets/{id}/status": { patch: withId(endpoint("Agent", "เปลี่ยนสถานะ", statusSchema)) },
    "/agent/tickets/{id}/comments": { post: withId(endpoint("Agent", "สนทนากับผู้แจ้ง", commentSchema)) },
    "/agent/tickets/{id}/resolve": { patch: withId(endpoint("Agent", "บันทึกผลการแก้ไข", resolveSchema)) },

    "/admin/users": { get: endpoint("Admin", "ดูผู้ใช้และเจ้าหน้าที่", undefined, ["role"]) },
    "/admin/users/{id}": { patch: withId(endpoint("Admin", "แก้ไขผู้ใช้", updateUserSchema)) },
    "/admin/categories/{id}": {
      put: withId(endpoint("Admin", "แก้ไขหมวดหมู่", categorySchema)),
      delete: withId(endpoint("Admin", "ลบหมวดหมู่")),
    },
    "/admin/departments/{id}": { delete: withId(endpoint("Admin", "ลบแผนก")) },
    "/admin/reports/summary": { get: endpoint("Admin", "รายงานภาพรวม") },
    "/admin/logs": { get: endpoint("Admin", "ประวัติการดำเนินงาน", undefined, ["ticketId", "page"]) },
  },
};