import dotenv from "dotenv";

dotenv.config();

const nodeEnv = process.env.NODE_ENV ?? "development";
const mongoUri = process.env.MONGODB_URI;
const placeholderPattern = /<[^>]+>/;
const isPlaceholderValue = (value) => !value || placeholderPattern.test(value);

const required = ["JWT_SECRET"];

if (nodeEnv === "production") {
  required.push("MONGODB_URI");
}

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

if (nodeEnv === "production" && isPlaceholderValue(mongoUri)) {
  throw new Error("MONGODB_URI must be set to a real MongoDB connection string in production.");
}

if (nodeEnv === "production" && process.env.JWT_SECRET === "replace-with-a-long-random-secret") {
  throw new Error("JWT_SECRET must be replaced with a strong secret in production.");
}

const parseOrigins = (value) =>
  value
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean) ?? [];

export const env = {
  nodeEnv,
  port: Number(process.env.PORT ?? 5000),
  mongoUri,
  useMemoryMongo: nodeEnv !== "production" && isPlaceholderValue(mongoUri),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:5173",
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS ?? process.env.CLIENT_URL ?? "http://localhost:5173"),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX ?? 200)
};
