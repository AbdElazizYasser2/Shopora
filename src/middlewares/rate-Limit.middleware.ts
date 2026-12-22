import rateLimit, { Options } from "express-rate-limit";
import { RedisReply, RedisStore } from "rate-limit-redis";
import redis from "../config/redis.ts";
import ApiError from "../utils/ApiError.ts";

const createLimiter = (
  name: string,
  limit: number,
  options: Partial<Options> = {},
) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    passOnStoreError: true,
    store: new RedisStore({
      prefix: `rl:${name}:`,
      sendCommand: (command: string, ...args: string[]) =>
        redis.call(command, ...args) as Promise<RedisReply>,
    }),
    handler: (req, res, next) =>
      next(new ApiError("Too many requests, please try again later", 429)),
    ...options,
  });

export const globalLimiter = createLimiter("global", 300);
export const authLimiter = createLimiter("auth", 10, {
  skipSuccessfulRequests: true,
});
export const forgotPasswordLimiter = createLimiter("forgot", 3);
export const paymentLimiter = createLimiter("payment", 20);
export const paymentReadLimiter = createLimiter("payment-read", 100);
