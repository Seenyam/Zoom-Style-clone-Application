import compression from "compression";
import cors from "cors";
import express from "express";
import mongoSanitize from "express-mongo-sanitize";
import helmet from "helmet";
import hpp from "hpp";
import morgan from "morgan";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import { authRoutes } from "./routes/authRoutes.js";
import { meetingRoutes } from "./routes/meetingRoutes.js";
import { userRoutes } from "./routes/userRoutes.js";

export const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS."));
      },
      credentials: true
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(mongoSanitize());
  app.use(hpp());
  app.use(compression());
  app.use(apiLimiter);

  if (env.nodeEnv !== "test") {
    app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
  }

  app.get("/health", (_req, res) => {
    res.json({
      success: true,
      service: "video-meeting-backend",
      status: "ok"
    });
  });

  app.use("/api", authRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/meeting", meetingRoutes);
  app.use("/api", userRoutes);

  app.use("/", authRoutes);
  app.use("/meeting", meetingRoutes);
  app.use("/", userRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
