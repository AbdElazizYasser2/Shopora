import { Redis } from "ioredis";

const redis = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379", {
  maxRetriesPerRequest: 1,
  commandTimeout: 2000,
});

redis.on("error", (err) => console.error("Redis error:", err.message));

export default redis;
