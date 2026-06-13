import { Router } from "express";
import { login, logout, profile, signup } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import { validate } from "../middleware/validate.js";
import { loginValidators, signupValidators } from "../validators/authValidators.js";

export const authRoutes = Router();

authRoutes.post("/signup", authLimiter, signupValidators, validate, signup);
authRoutes.post("/login", authLimiter, loginValidators, validate, login);
authRoutes.post("/logout", authenticate, logout);
authRoutes.get("/profile", authenticate, profile);
