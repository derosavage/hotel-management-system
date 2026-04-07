import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { authRouter } from "./routes/auth-routes.js";
import { billingRouter } from "./routes/billing-routes.js";
import { bookingRouter } from "./routes/booking-routes.js";
import { guestRouter } from "./routes/guest-routes.js";
import { housekeepingRouter } from "./routes/housekeeping-routes.js";
import { reportRouter } from "./routes/report-routes.js";

export const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, "../../frontend/dist");
const allowedOrigins = env.FRONTEND_URL.split(",").map((origin) => origin.trim());

function isAllowedOrigin(origin: string) {
  if (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:")) return true;
  return allowedOrigins.includes(origin) || origin.endsWith(".onrender.com");
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed"));
    },
    credentials: true
  })
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/billing", billingRouter);
app.use("/api/guests", guestRouter);
app.use("/api/housekeeping", housekeepingRouter);
app.use("/api/reports", reportRouter);

app.use(express.static(frontendDistPath));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(frontendDistPath, "index.html"));
});

app.use(errorHandler);
