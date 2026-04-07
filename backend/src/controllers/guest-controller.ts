import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

const noteSchema = z.object({
  note: z.string().min(2),
  tags: z.string().optional()
});

export async function listGuests(_req: Request, res: Response) {
  const guests = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: {
      bookings: {
        include: {
          room: true
        }
      },
      crmNotes: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return res.json(guests);
}

export async function addGuestNote(req: Request, res: Response) {
  const payload = noteSchema.parse(req.body);
  const note = await prisma.cRMNote.create({
    data: {
      userId: String(req.params.id),
      note: payload.note,
      tags: payload.tags
    }
  });

  return res.status(201).json(note);
}
