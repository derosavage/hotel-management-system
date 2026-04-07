import { useState, type FormEvent } from "react";
import { api } from "../api/client";
import { BookingCard } from "../components/booking-card";
import { useAuth } from "../hooks/use-auth";
import type { Room } from "../types";

export function AvailabilityPage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [search, setSearch] = useState({
    checkInDate: "",
    checkOutDate: ""
  });
  const [message, setMessage] = useState<string | null>(null);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const result = await api<Room[]>(
      `/bookings/availability?checkInDate=${encodeURIComponent(new Date(search.checkInDate).toISOString())}&checkOutDate=${encodeURIComponent(new Date(search.checkOutDate).toISOString())}`
    );
    setRooms(result);
  }

  async function handleBook(roomId: string) {
    if (!user) {
      setMessage("Please sign in as a customer before booking.");
      return;
    }

    await api("/bookings", {
      method: "POST",
      body: JSON.stringify({
        roomId,
        checkInDate: new Date(search.checkInDate).toISOString(),
        checkOutDate: new Date(search.checkOutDate).toISOString(),
        adults: 2,
        children: 0
      })
    });

    setMessage("Booking created successfully.");
  }

  return (
    <section className="page-grid">
      <form className="card form-grid" onSubmit={handleSearch}>
        <h2>Real-time availability</h2>
        <input
          type="date"
          value={search.checkInDate}
          onChange={(event) => setSearch((current) => ({ ...current, checkInDate: event.target.value }))}
          required
        />
        <input
          type="date"
          value={search.checkOutDate}
          onChange={(event) => setSearch((current) => ({ ...current, checkOutDate: event.target.value }))}
          required
        />
        <button type="submit">Search rooms</button>
      </form>
      {message ? <p className="banner">{message}</p> : null}
      <div className="list-grid">
        {rooms.map((room) => (
          <BookingCard key={room.id} room={room} onBook={handleBook} />
        ))}
      </div>
    </section>
  );
}
