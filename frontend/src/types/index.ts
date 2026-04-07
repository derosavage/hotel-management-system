export type Role = "ADMIN" | "RECEPTIONIST" | "CUSTOMER";

export type User = {
  id: string;
  fullName: string;
  email: string;
  role: Role;
};

export type Room = {
  id: string;
  number: string;
  floor: number;
  status: string;
  roomType: {
    name: string;
    description: string;
    baseRate: string | number;
    capacity: number;
    amenities: string;
  };
};

export type Booking = {
  id: string;
  bookingCode: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  totalAmount: string | number;
  status: string;
  room: Room;
  customer: User;
};

export type DashboardMetrics = {
  totalRooms: number;
  occupiedRooms: number;
  occupancyRate: number;
  activeBookings: number;
  revenue: number;
  pendingHousekeeping: number;
};
