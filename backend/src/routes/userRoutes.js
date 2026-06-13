import { Router } from "express";
import { getHistory, listUsers } from "../controllers/userController.js";
import { authenticate } from "../middleware/auth.js";

export const userRoutes = Router();

userRoutes.get("/users", authenticate, listUsers);
userRoutes.get("/history", authenticate, getHistory);
