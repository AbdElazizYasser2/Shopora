import * as Sentry from "@sentry/node";
import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.ts";
import connectionDB from "./config/database.ts";
import redis from "./config/redis.ts";
import initSocket from "./config/socket.ts";
import { emailQueue } from "./queues/email.queue.ts";
import { orderQueue } from "./queues/order.queue.ts";
import logger from "./utils/logger.ts";

await connectionDB();

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () =>
  logger.info(`Server running on port ${PORT}`),
);
const io = initSocket(server);

const shutdown = async (exitCode: number) => {
  setTimeout(() => process.exit(1), 10_000).unref();
  await io.close();
  await Promise.allSettled([
    emailQueue.close(),
    orderQueue.close(),
    redis.quit(),
    mongoose.disconnect(),
    Sentry.close(2000),
  ]);
  process.exit(exitCode);
};

const crash = (err: unknown) => {
  logger.fatal({ err }, "Unhandled error");
  Sentry.captureException(err);
  void shutdown(1);
};

process.on("uncaughtException", crash);
process.on("unhandledRejection", crash);
process.once("SIGINT", () => void shutdown(0));
process.once("SIGTERM", () => void shutdown(0));

export default server;
