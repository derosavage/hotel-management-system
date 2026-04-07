import type { Room } from "../types";

type BookingCardProps = {
  room: Room;
  onBook: (roomId: string) => void;
};

export function BookingCard({ room, onBook }: BookingCardProps) {
  return (
    <article className="card booking-card">
      <div>
        <p className="eyebrow">Room {room.number}</p>
        <h3>{room.roomType.name}</h3>
        <p>{room.roomType.description}</p>
      </div>
      <p>
        Capacity {room.roomType.capacity} | ${Number(room.roomType.baseRate).toFixed(2)} per night
      </p>
      <p>{room.roomType.amenities}</p>
      <button onClick={() => onBook(room.id)}>Reserve room</button>
    </article>
  );
}
