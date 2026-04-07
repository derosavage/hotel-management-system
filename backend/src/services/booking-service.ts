import { BookingStatus, Prisma, Role, RoomStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

type BookingInput = {
  customerId: string;
  roomId: string;
  checkInDate: Date;
  checkOutDate: Date;
  adults: number;
  children: number;
  specialNotes?: string;
};

function nightsBetween(checkInDate: Date, checkOutDate: Date) {
  const milliseconds = checkOutDate.getTime() - checkInDate.getTime();
  return Math.max(1, Math.ceil(milliseconds / (1000 * 60 * 60 * 24)));
}

export async function findAvailableRooms(checkInDate: Date, checkOutDate: Date) {
  return prisma.room.findMany({
    where: {
      status: { not: RoomStatus.MAINTENANCE },
      bookings: {
        none: {
          status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN] },
          checkInDate: { lt: checkOutDate },
          checkOutDate: { gt: checkInDate }
        }
      }
    },
    include: {
      roomType: true
    },
    orderBy: {
      number: "asc"
    }
  });
}

export async function createBooking(input: BookingInput) {
  if (input.checkOutDate <= input.checkInDate) {
    throw new Error("Check-out must be after check-in");
  }

  return prisma.$transaction(
    async (tx) => {
      const room = await tx.room.findUnique({
        where: { id: input.roomId },
        include: { roomType: true }
      });

      if (!room) {
        throw new Error("Room not found");
      }

      const overlapping = await tx.booking.findFirst({
        where: {
          roomId: input.roomId,
          status: {
            in: [BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN]
          },
          checkInDate: { lt: input.checkOutDate },
          checkOutDate: { gt: input.checkInDate }
        }
      });

      if (overlapping) {
        throw new Error("Room is no longer available for those dates");
      }

      const nights = nightsBetween(input.checkInDate, input.checkOutDate);
      const subtotal = Number(room.roomType.baseRate) * nights;
      const taxes = subtotal * 0.12;
      const total = subtotal + taxes;

      const booking = await tx.booking.create({
        data: {
          bookingCode: `BKG-${Date.now()}`,
          customerId: input.customerId,
          roomId: input.roomId,
          checkInDate: input.checkInDate,
          checkOutDate: input.checkOutDate,
          adults: input.adults,
          children: input.children,
          totalAmount: total,
          specialNotes: input.specialNotes,
          status: BookingStatus.CONFIRMED
        },
        include: {
          room: { include: { roomType: true } },
          customer: true
        }
      });

      await tx.invoice.create({
        data: {
          bookingId: booking.id,
          subtotal,
          taxes,
          extras: 0,
          total
        }
      });

      await tx.room.update({
        where: { id: input.roomId },
        data: { status: RoomStatus.RESERVED }
      });

      return booking;
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable
    }
  );
}

export async function checkInBooking(bookingId: string, assignedById: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId }
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new Error("Only confirmed bookings can be checked in");
    }

    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.CHECKED_IN,
        stay: {
          upsert: {
            create: {
              assignedById,
              checkedInAt: new Date()
            },
            update: {
              assignedById,
              checkedInAt: new Date()
            }
          }
        }
      },
      include: {
        stay: true,
        room: true,
        customer: true
      }
    });

    await tx.room.update({
      where: { id: booking.roomId },
      data: { status: RoomStatus.OCCUPIED }
    });

    return updated;
  });
}

export async function checkOutBooking(bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { invoice: true }
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.status !== BookingStatus.CHECKED_IN) {
      throw new Error("Only checked-in bookings can be checked out");
    }

    const paidAmount = booking.invoice
      ? await tx.payment.aggregate({
          where: {
            invoiceId: booking.invoice.id,
            status: "PAID"
          },
          _sum: { amount: true }
        })
      : null;

    if (booking.invoice && Number(paidAmount?._sum.amount ?? 0) < Number(booking.invoice.total)) {
      throw new Error("Invoice must be fully paid before check-out");
    }

    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: {
        status: BookingStatus.CHECKED_OUT,
        stay: {
          update: {
            checkedOutAt: new Date()
          }
        }
      },
      include: {
        stay: true,
        invoice: { include: { payments: true } }
      }
    });

    await tx.room.update({
      where: { id: booking.roomId },
      data: { status: RoomStatus.CLEANING }
    });

    await tx.housekeepingTask.create({
      data: {
        roomId: booking.roomId,
        task: "Post-checkout cleaning"
      }
    });

    return updated;
  });
}

export function canManageBooking(role: Role) {
  return role === Role.ADMIN || role === Role.RECEPTIONIST;
}
