import { Router } from "express";
import {
  createHousekeepingTask,
  listHousekeepingTasks,
  updateHousekeepingTask
} from "../controllers/housekeeping-controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const housekeepingRouter = Router();

housekeepingRouter.get("/", requireAuth, requireRole("ADMIN", "RECEPTIONIST"), listHousekeepingTasks);
housekeepingRouter.post("/", requireAuth, requireRole("ADMIN", "RECEPTIONIST"), createHousekeepingTask);
housekeepingRouter.patch("/:id", requireAuth, requireRole("ADMIN", "RECEPTIONIST"), updateHousekeepingTask);
