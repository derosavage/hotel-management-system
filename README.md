# Hotel Management System

Full-stack hotel management system with:

- Role-based authentication for admin, receptionist, and customer users
- Real-time room availability with double-booking prevention
- Booking, check-in, check-out, billing, payments, and CRM flows
- Housekeeping and reporting modules
- REST API backend and React frontend

## Stack

- Backend: Node.js, Express, TypeScript, Prisma
- Frontend: React, TypeScript, Vite
- Database: PostgreSQL on Render via Prisma

## Run

1. Create `backend/.env` from `backend/.env.example`
2. Install dependencies with `npm install`
3. Generate Prisma client with `npm run prisma:generate --workspace backend`
4. Run migrations with `npm run prisma:migrate --workspace backend`
5. Start backend: `npm run dev:backend`
6. Start frontend: `npm run dev:frontend`

## Render

This repo includes a `render.yaml` Blueprint that provisions:

- one Node web service for the API and frontend
- one Render Postgres database

Connect the repo in Render and sync the Blueprint to create the live stack.
