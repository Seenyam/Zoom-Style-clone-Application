import mongoose from "mongoose";
import { env } from "./env.js";

let memoryServer;

const resolveMongoUri = async () => {
  if (!env.useMemoryMongo) {
    return env.mongoUri;
  }

  if (!memoryServer) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    console.warn("Using in-memory MongoDB because MONGODB_URI is missing or still contains a placeholder.");
  }

  return memoryServer.getUri();
};

export const connectDatabase = async () => {
  mongoose.set("strictQuery", true);

  const connection = await mongoose.connect(await resolveMongoUri(), {
    autoIndex: env.nodeEnv !== "production"
  });

  return connection;
};

export const disconnectDatabase = async () => {
  await mongoose.connection.close();
  await memoryServer?.stop();
  memoryServer = null;
};
