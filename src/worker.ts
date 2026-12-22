import * as Sentry from "@sentry/node";
import { Worker } from "bullmq";
import "dotenv/config";
import mongoose from "mongoose";
import connectionDB from "./config/database.ts";
import "./modules/categories/category.model.ts";
import "./modules/users/user.model.ts";
import { connection, EmailJob } from "./queues/email.queue.ts";
import sendEmail from "./services/email.service.ts";
import { expireOrder } from "./services/order-expiry.service.ts";
import logger from "./utils/logger.ts";

await connectionDB();

const workers = [
  new Worker<EmailJob>("email", (job) => sendEmail(job.data), {
    connection,
    concurrency: 5,
  }),
  new Worker<{ orderId: string }>(
    "orders",
    (job) => expireOrder(job.data.orderId),
    { connection },
  ),
];

for (const worker of workers) {
  worker.on("failed", (job, err) => {
    logger.error({ err, jobId: job?.id }, "Job failed");
    Sentry.captureException(err);
  });
  worker.on("error", (err) => logger.error({ err }, "Worker error"));
}

const shutdown = async () => {
  await Promise.allSettled(workers.map((w) => w.close()));
  await Promise.allSettled([mongoose.disconnect(), Sentry.close(2000)]);
  process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
