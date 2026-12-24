import { Router } from "express";
import * as ticketController from "../controllers/ticket.controller.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = Router();

// ทุก route ในไฟล์นี้ต้องเป็น Employee
router.use(authenticate, authorize("EMPLOYEE"));

router.post("/", ticketController.createTicket);
router.get("/", ticketController.getMyTickets);
router.get("/:id", ticketController.getMyTicket);
router.post("/:id/comments", ticketController.replyTicket);
router.patch("/:id/cancel", ticketController.cancelTicket);

export default router;