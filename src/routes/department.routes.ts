import { Router } from "express";
import * as departmentController from "../controllers/department.controller.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = Router();

router.get("/", departmentController.getDepartments);
router.post("/", authenticate, authorize("ADMIN"), departmentController.createDepartment);
router.put("/:id", authenticate, authorize("ADMIN"), departmentController.updateDepartment);

export default router;