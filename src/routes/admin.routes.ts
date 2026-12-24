import { Router } from "express";
import * as adminController from "../controllers/admin.controller.js";
import { authenticate, authorize } from "../middlewares/auth.js";

const router = Router();
router.use(authenticate, authorize("ADMIN"));

router.get("/users", adminController.getUsers);
router.patch("/users/:id", adminController.updateUser);
router.put("/categories/:id", adminController.updateCategory);
router.delete("/categories/:id", adminController.deleteCategory);
router.delete("/departments/:id", adminController.deleteDepartment);
router.get("/reports/summary", adminController.getSummary);
router.get("/logs", adminController.getLogs);

export default router;