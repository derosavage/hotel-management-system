import { Router } from "express";
import { dashboardMetrics } from "../controllers/report-controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const reportRouter = Router();

reportRouter.get("/dashboard", requireAuth, requireRole("ADMIN", "RECEPTIONIST"), dashboardMetrics);
