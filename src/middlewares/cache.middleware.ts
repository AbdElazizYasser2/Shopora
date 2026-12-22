import { NextFunction, Request, Response } from "express";
import redis from "../config/redis.ts";

export const cacheResponse =
  (namespace: string, ttl = 60) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const key = `cache:${namespace}:${req.language}:${req.originalUrl}`;

    try {
      const cached = await redis.get(key);
      if (cached) return void res.type("json").send(cached);
    } catch {
      return next();
    }

    const json = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200) {
        redis.set(key, JSON.stringify(body), "EX", ttl).catch(console.error);
      }
      return json(body);
    };
    next();
  };

const deleteNamespace = async (namespace: string) => {
  for await (const keys of redis.scanStream({
    match: `cache:${namespace}:*`,
    count: 100,
  })) {
    if (keys.length) await redis.unlink(...keys);
  }
};

export const clearCache =
  (...namespaces: string[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    res.on("finish", () => {
      if (res.statusCode < 400) {
        Promise.all(namespaces.map(deleteNamespace)).catch(console.error);
      }
    });
    next();
  };
