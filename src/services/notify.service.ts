import { Emitter } from "@socket.io/redis-emitter";
import redis from "../config/redis.ts";
import {
  NOTIFICATION_TYPES,
  NotificationType,
} from "../constants/notification.ts";
import Notification from "../modules/notifications/notification.model.ts";
import logger from "../utils/logger.ts";

const emitter = new Emitter(redis);

export const notifyOrder = async (
  userId: string,
  title: string,
  message: string,
  orderId: string,
  type: NotificationType = NOTIFICATION_TYPES.ORDER_PLACED,
) => {
  try {
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      data: { orderId },
    });
    emitter.to(`user:${userId}`).emit("notification", notification.toJSON());
  } catch (err) {
    logger.error({ err }, "Notification failed");
  }
};
