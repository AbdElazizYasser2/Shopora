import { Queue } from "bullmq";
import { connection } from "./email.queue.ts";

export const PAYMENT_WINDOW = 30 * 60 * 1000;

export const orderQueue = new Queue<{ orderId: string }>("orders", {
  connection: { ...connection, enableOfflineQueue: false },
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 10_000 },
    removeOnComplete: true,
    removeOnFail: 100,
  },
});

export const scheduleExpiry = (orderId: string) =>
  orderQueue.add(
    "expire",
    { orderId },
    { delay: PAYMENT_WINDOW, jobId: `expire-${orderId}` },
  );
