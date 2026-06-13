import http from "http";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { configureSocket } from "./socket/index.js";

const startServer = async () => {
  await connectDatabase();

  const app = createApp();
  const server = http.createServer(app);

  configureSocket(server);

  server.listen(env.port, () => {
    console.log(`API server running on port ${env.port}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
