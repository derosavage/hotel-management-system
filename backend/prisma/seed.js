import bcrypt from "bcryptjs";
import { PrismaClient, Role, RoomStatus } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
    const passwordHash = await bcrypt.hash("Password123!", 10);
    await prisma.user.upsert({
        where: { email: "admin@hotel.local" },
        update: {},
        create: {
            email: "admin@hotel.local",
            fullName: "System Admin",
            role: Role.ADMIN,
            passwordHash
        }
    });
    await prisma.user.upsert({
        where: { email: "reception@hotel.local" },
        update: {},
        create: {
            email: "reception@hotel.local",
            fullName: "Reception Desk",
            role: Role.RECEPTIONIST,
            passwordHash
        }
    });
    const deluxe = await prisma.roomType.upsert({
        where: { name: "Deluxe" },
        update: {},
        create: {
            name: "Deluxe",
            description: "Spacious room with king bed and city view",
            baseRate: 120,
            capacity: 2,
            amenities: "WiFi,Smart TV,Mini Bar"
        }
    });
    const suite = await prisma.roomType.upsert({
        where: { name: "Executive Suite" },
        update: {},
        create: {
            name: "Executive Suite",
            description: "Suite with living area and premium amenities",
            baseRate: 240,
            capacity: 4,
            amenities: "WiFi,Smart TV,Jacuzzi,Kitchenette"
        }
    });
    const rooms = [
        { number: "101", floor: 1, roomTypeId: deluxe.id },
        { number: "102", floor: 1, roomTypeId: deluxe.id },
        { number: "201", floor: 2, roomTypeId: suite.id },
        { number: "202", floor: 2, roomTypeId: suite.id }
    ];
    for (const room of rooms) {
        await prisma.room.upsert({
            where: { number: room.number },
            update: {},
            create: {
                ...room,
                status: RoomStatus.AVAILABLE
            }
        });
    }
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
});
