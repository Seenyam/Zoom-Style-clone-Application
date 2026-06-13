import mongoose from "mongoose";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route ${req.originalUrl} not found.`));
};

export const errorHandler = (error, _req, res, _next) => {
  let statusCode = error.statusCode ?? 500;
  let message = error.message ?? "Internal server error.";
  let details = error.details;

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Validation failed.";
    details = Object.values(error.errors).map((err) => err.message);
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists.";
    details = Object.keys(error.keyValue ?? {});
  }

  if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired authentication token.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.nodeEnv === "development" ? { stack: error.stack } : {})
  });
};
