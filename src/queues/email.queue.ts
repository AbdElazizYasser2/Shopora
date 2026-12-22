import { Queue } from "bullmq";

const { hostname, port, password } = new URL(
  process.env.REDIS_URL || "redis://127.0.0.1:6379",
);

export const connection = {
  host: hostname,
  port: Number(port) || 6379,
  password: password || undefined,
};

export interface EmailJob {
  email: string;
  subject: string;
  message: string;
}

export const emailQueue = new Queue<EmailJob>("email", {
  connection: { ...connection, enableOfflineQueue: false },
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: true,
    removeOnFail: { age: 600 },
  },
});

export const queueEmail = (data: EmailJob) => emailQueue.add("send", data);
