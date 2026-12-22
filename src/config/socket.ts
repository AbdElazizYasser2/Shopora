import { createAdapter } from "@socket.io/redis-adapter";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import User from "../modules/users/user.model.ts";
import redis from "./redis.ts";

const initSocket = (server: HttpServer) => {
  const pub = redis.duplicate();
  const sub = redis.duplicate({ maxRetriesPerRequest: null });
  pub.on("error", console.error);
  sub.on("error", console.error);

  const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL },
    adapter: createAdapter(pub, sub),
  });

  io.use(async (socket, next) => {
    try {
      const { id, iat } = jwt.verify(
        socket.handshake.auth.token,
        process.env.JWT_SECRET as string,
        {
          algorithms: ["HS256"],
        },
      ) as { id: string; iat: number };

      const user = await User.findById(id);
      const changed = user?.passwordChangedAt?.getTime() ?? 0;
      if (!user || user.status !== "active" || iat < Math.floor(changed / 1000))
        throw new Error();

      socket.data.userId = id;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => socket.join(`user:${socket.data.userId}`));
  return io;
};

export default initSocket;
