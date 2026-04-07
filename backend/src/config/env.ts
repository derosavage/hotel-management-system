import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().default(4000),
  JWT_SECRET: z.string().min(10),
  FRONTEND_URL: z.string().min(1)
});

export const env = envSchema.parse(process.env);
