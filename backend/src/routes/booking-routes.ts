import { Router } from "express";
import {
  checkInHandler,
  checkOutHandler,
  createBookingHandler,
  getAvailability,
  listBookings
} from "../controllers/booking-controller.js";
import { requireAuth } from "../middleware/auth.js";

export const bookingRouter = Router();

bookingRouter.get("/availability", getAvailability);
bookingRouter.get("/", requireAuth, listBookings);
bookingRouter.post("/", requireAuth, createBookingHandler);
bookingRouter.patch("/:id/check-in", requireAuth, checkInHandler);
bookingRouter.patch("/:id/check-out", requireAuth, checkOutHandler);
