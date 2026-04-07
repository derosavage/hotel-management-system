import { Router } from "express";
import { login, me, registerCustomer } from "../controllers/auth-controller.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

authRouter.post("/register", registerCustomer);
authRouter.post("/login", login);
authRouter.get("/me", requireAuth, me);
