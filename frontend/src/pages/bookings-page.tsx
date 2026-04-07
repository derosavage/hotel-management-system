import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../hooks/use-auth";
import type { Booking } from "../types";

export function BookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Booking[]>("/bookings")
      .then(setBookings)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load bookings"));
  }, []);

  async function updateBooking(id: string, action: "check-in" | "check-out") {
    await api(`/bookings/${id}/${action}`, { method: "PATCH" });
    const refreshed = await api<Booking[]>("/bookings");
    setBookings(refreshed);
  }

  return (
    <section className="page-grid">
      <div className="card">
        <h2>{user?.role === "CUSTOMER" ? "My bookings" : "Booking operations"}</h2>
        {error ? <p className="error-text">{error}</p> : null}
        <div className="table-like">
          {bookings.map((booking) => (
            <article key={booking.id} className="row">
              <div>
                <strong>{booking.bookingCode}</strong>
                <p>
                  Room {booking.room.number} | {booking.room.roomType.name}
                </p>
              </div>
              <div>
                <p>
                  {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
                </p>
                <span className="pill">{booking.status}</span>
              </div>
              <div>
                <strong>${Number(booking.totalAmount).toFixed(2)}</strong>
              </div>
              {user?.role !== "CUSTOMER" ? (
                <div className="row-actions">
                  <button onClick={() => updateBooking(booking.id, "check-in")}>Check in</button>
                  <button className="ghost-button" onClick={() => updateBooking(booking.id, "check-out")}>
                    Check out
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
