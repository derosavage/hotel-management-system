import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import {
  canManageBooking,
  checkInBooking,
  checkOutBooking,
  createBooking,
  findAvailableRooms
} from "../services/booking-service.js";

const availabilitySchema = z.object({
  checkInDate: z.string().datetime(),
  checkOutDate: z.string().datetime()
});

const bookingSchema = z.object({
  roomId: z.string().min(1),
  checkInDate: z.string().datetime(),
  checkOutDate: z.string().datetime(),
  adults: z.number().int().min(1),
  children: z.number().int().min(0).default(0),
  specialNotes: z.string().optional()
});

export async function getAvailability(req: Request, res: Response) {
  const query = availabilitySchema.parse(req.query);
  const rooms = await findAvailableRooms(new Date(query.checkInDate), new Date(query.checkOutDate));
  return res.json(rooms);
}

export async function listBookings(req: Request, res: Response) {
  const bookings = await prisma.booking.findMany({
    where: req.auth?.role === "CUSTOMER" ? { customerId: req.auth.userId } : undefined,
    include: {
      customer: true,
      room: { include: { roomType: true } },
      invoice: { include: { payments: true } },
      stay: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return res.json(bookings);
}

export async function createBookingHandler(req: Request, res: Response) {
  const payload = bookingSchema.parse(req.body);
  const booking = await createBooking({
    customerId: req.auth!.userId,
    roomId: payload.roomId,
    checkInDate: new Date(payload.checkInDate),
    checkOutDate: new Date(payload.checkOutDate),
    adults: payload.adults,
    children: payload.children,
    specialNotes: payload.specialNotes
  });

  return res.status(201).json(booking);
}

export async function checkInHandler(req: Request, res: Response) {
  if (!canManageBooking(req.auth!.role)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const booking = await checkInBooking(String(req.params.id), req.auth!.userId);
  return res.json(booking);
}

export async function checkOutHandler(req: Request, res: Response) {
  if (!canManageBooking(req.auth!.role)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const booking = await checkOutBooking(String(req.params.id));
  return res.json(booking);
}
