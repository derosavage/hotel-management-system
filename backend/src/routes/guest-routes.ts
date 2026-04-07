import { Router } from "express";
import { addGuestNote, listGuests } from "../controllers/guest-controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const guestRouter = Router();

guestRouter.get("/", requireAuth, requireRole("ADMIN", "RECEPTIONIST"), listGuests);
guestRouter.post("/:id/notes", requireAuth, requireRole("ADMIN", "RECEPTIONIST"), addGuestNote);
