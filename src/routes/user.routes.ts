import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { loginLimiter } from "../middlewares/loginLimiter.js";

const router = Router();

router.post("/login", loginLimiter, userController.login);
router.post("/", authenticate, authorize("ADMIN"), userController.createUser);

export default router;