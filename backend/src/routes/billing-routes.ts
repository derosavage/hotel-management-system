import { Router } from "express";
import { addPayment, listInvoices } from "../controllers/billing-controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const billingRouter = Router();

billingRouter.get("/", requireAuth, requireRole("ADMIN", "RECEPTIONIST"), listInvoices);
billingRouter.post("/:id/payments", requireAuth, requireRole("ADMIN", "RECEPTIONIST"), addPayment);
