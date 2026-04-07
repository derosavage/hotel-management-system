import type { Request, Response } from "express";
import { HousekeepingStatus, RoomStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

const taskSchema = z.object({
  roomId: z.string().min(1),
  task: z.string().min(2),
  assignedTo: z.string().optional(),
  dueDate: z.string().datetime().optional()
});

const statusSchema = z.object({
  status: z.nativeEnum(HousekeepingStatus)
});

export async function listHousekeepingTasks(_req: Request, res: Response) {
  const tasks = await prisma.housekeepingTask.findMany({
    include: {
      room: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return res.json(tasks);
}

export async function createHousekeepingTask(req: Request, res: Response) {
  const payload = taskSchema.parse(req.body);
  const task = await prisma.housekeepingTask.create({
    data: {
      roomId: payload.roomId,
      task: payload.task,
      assignedTo: payload.assignedTo,
      dueDate: payload.dueDate ? new Date(payload.dueDate) : undefined
    }
  });

  await prisma.room.update({
    where: { id: payload.roomId },
    data: { status: RoomStatus.CLEANING }
  });

  return res.status(201).json(task);
}

export async function updateHousekeepingTask(req: Request, res: Response) {
  const payload = statusSchema.parse(req.body);
  const task = await prisma.housekeepingTask.update({
    where: { id: String(req.params.id) },
    data: {
      status: payload.status
    },
    include: {
      room: true
    }
  });

  if (payload.status === HousekeepingStatus.DONE) {
    await prisma.room.update({
      where: { id: task.roomId },
      data: { status: RoomStatus.AVAILABLE }
    });
  }

  return res.json(task);
}
