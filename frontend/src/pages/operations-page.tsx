import { useEffect, useState } from "react";
import { api } from "../api/client";

type HousekeepingTask = {
  id: string;
  task: string;
  status: string;
  room: { number: string };
};

type Guest = {
  id: string;
  fullName: string;
  email: string;
  crmNotes: { id: string; note: string }[];
};

type Invoice = {
  id: string;
  total: string | number;
  paymentStatus: string;
  booking: {
    bookingCode: string;
    customer: { fullName: string };
    room: { number: string };
  };
};

export function OperationsPage() {
  const [tasks, setTasks] = useState<HousekeepingTask[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    Promise.all([
      api<HousekeepingTask[]>("/housekeeping"),
      api<Guest[]>("/guests"),
      api<Invoice[]>("/billing")
    ])
      .then(([taskData, guestData, invoiceData]) => {
        setTasks(taskData);
        setGuests(guestData);
        setInvoices(invoiceData);
      })
      .catch(() => undefined);
  }, []);

  async function markDone(id: string) {
    await api(`/housekeeping/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "DONE" })
    });
    const updated = await api<HousekeepingTask[]>("/housekeeping");
    setTasks(updated);
  }

  return (
    <section className="page-grid ops-grid">
      <div className="card">
        <h2>Housekeeping</h2>
        {tasks.map((task) => (
          <article key={task.id} className="row">
            <div>
              <strong>Room {task.room.number}</strong>
              <p>{task.task}</p>
            </div>
            <div className="row-actions">
              <span className="pill">{task.status}</span>
              <button onClick={() => markDone(task.id)}>Mark done</button>
            </div>
          </article>
        ))}
      </div>
      <div className="card">
        <h2>Guest CRM</h2>
        {guests.map((guest) => (
          <article key={guest.id} className="row">
            <div>
              <strong>{guest.fullName}</strong>
              <p>{guest.email}</p>
            </div>
            <span>{guest.crmNotes.length} notes</span>
          </article>
        ))}
      </div>
      <div className="card">
        <h2>Billing</h2>
        {invoices.map((invoice) => (
          <article key={invoice.id} className="row">
            <div>
              <strong>{invoice.booking.bookingCode}</strong>
              <p>
                {invoice.booking.customer.fullName} | Room {invoice.booking.room.number}
              </p>
            </div>
            <div>
              <strong>${Number(invoice.total).toFixed(2)}</strong>
              <span className="pill">{invoice.paymentStatus}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
