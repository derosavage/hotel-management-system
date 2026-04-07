import type { Request, Response } from "express";
import { PaymentStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

const paymentSchema = z.object({
  amount: z.number().positive(),
  method: z.string().min(2),
  transactionRef: z.string().optional()
});

export async function listInvoices(_req: Request, res: Response) {
  const invoices = await prisma.invoice.findMany({
    include: {
      booking: {
        include: {
          customer: true,
          room: true
        }
      },
      payments: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return res.json(invoices);
}

export async function addPayment(req: Request, res: Response) {
  const payload = paymentSchema.parse(req.body);
  const invoice = await prisma.invoice.findUnique({
    where: { id: String(req.params.id) },
    include: { payments: true }
  });

  if (!invoice) {
    return res.status(404).json({ message: "Invoice not found" });
  }

  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      amount: payload.amount,
      method: payload.method,
      transactionRef: payload.transactionRef,
      status: PaymentStatus.PAID
    }
  });

  const totalPaid =
    invoice.payments.reduce((sum: number, item) => sum + Number(item.amount), 0) +
    payload.amount;
  const nextStatus = totalPaid >= Number(invoice.total) ? PaymentStatus.PAID : PaymentStatus.PENDING;

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      paymentStatus: nextStatus
    }
  });

  return res.status(201).json(payment);
}
