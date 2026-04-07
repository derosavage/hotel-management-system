import type { Request, Response } from "express";
import { BookingStatus, RoomStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export async function dashboardMetrics(_req: Request, res: Response) {
  const [totalRooms, occupiedRooms, activeBookings, revenue, pendingHousekeeping] = await Promise.all([
    prisma.room.count(),
    prisma.room.count({ where: { status: RoomStatus.OCCUPIED } }),
    prisma.booking.count({ where: { status: { in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN] } } }),
    prisma.payment.aggregate({
      where: { status: "PAID" },
      _sum: { amount: true }
    }),
    prisma.housekeepingTask.count({ where: { status: { in: ["TODO", "IN_PROGRESS"] } } })
  ]);

  return res.json({
    totalRooms,
    occupiedRooms,
    occupancyRate: totalRooms === 0 ? 0 : Number(((occupiedRooms / totalRooms) * 100).toFixed(2)),
    activeBookings,
    revenue: Number(revenue._sum.amount ?? 0),
    pendingHousekeeping
  });
}
