import express from "express";
import type { Request, Response } from "express";
import { prisma } from "./lib/prisma.js";
import departmentRoutes from "./routes/department.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import userRoutes from "./routes/user.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import agentRoutes from "./routes/agent.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { logAdminAction } from "./middlewares/logAdminAction.js";
import swaggerUi from "swagger-ui-express";
import { swaggerDocument } from "./doc/swagger.js";

const app = express();
app.set("trust proxy", 1);

app.use(express.json());

function healthCheck(req: Request, res: Response) {
  res.json({ message: "Helpdesk API is running" });
}

async function databaseCheck(req: Request, res: Response) {
  try {
    // ส่งคำสั่งง่าย ๆ ไปถามฐานข้อมูล
    await prisma.$queryRaw`SELECT 1`;
    res.json({ message: "Database connected" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database connection failed" });
  }
}
app.use(logAdminAction);
app.get("/health", healthCheck);
app.get("/health/db", databaseCheck);
app.use("/departments", departmentRoutes);
app.use("/users", userRoutes);
app.use("/categories", categoryRoutes);
app.use("/tickets", ticketRoutes);
app.use("/agent/tickets", agentRoutes);
app.use("/admin", adminRoutes);

app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, { swaggerOptions: { persistAuthorization: true } })
);

app.use(errorHandler);

export default app;