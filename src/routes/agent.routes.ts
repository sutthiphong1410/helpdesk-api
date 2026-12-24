import { Router } from "express";
import * as agentController from "../controllers/agent.controller.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = Router();
router.use(authenticate, authorize("SUPPORT_AGENT"));

router.get("/", agentController.getTickets);
router.get("/:id", agentController.getTicket);
router.patch("/:id/claim", agentController.claimTicket);
router.patch("/:id/assign", agentController.assignTicket);
router.patch("/:id/status", agentController.changeStatus);
router.post("/:id/comments", agentController.replyTicket);
router.patch("/:id/resolve", agentController.resolveTicket);

export default router;