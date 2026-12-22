import { Request, Response } from "express";
import { NOTIFICATION_TYPES } from "../../constants/notification.ts";
import { queueEmail } from "../../queues/email.queue.ts";
import { scheduleExpiry } from "../../queues/order.queue.ts";
import { notifyOrder } from "../../services/notify.service.ts";
import logger from "../../utils/logger.ts";
import sendResponse from "../../utils/sendResponse.ts";
import * as OrderService from "./order.service.ts";

const userId = (req: Request) => req.user!._id.toString();
const paramId = (req: Request) => req.params.id as string;

const STATUS_TYPES = {
  shipped: NOTIFICATION_TYPES.ORDER_SHIPPED,
  delivered: NOTIFICATION_TYPES.ORDER_DELIVERED,
  cancelled: NOTIFICATION_TYPES.ORDER_CANCELLED,
} as const;

export const getAllOrders = async (req: Request, res: Response) => {
  const result = await OrderService.getAllOrders(req.query);
  sendResponse(res, 200, req.t("order:all_fetched"), result);
};

export const getUserOrders = async (req: Request, res: Response) => {
  const result = await OrderService.getUserOrders(userId(req), req.query);
  sendResponse(res, 200, req.t("order:user_fetched"), result);
};

export const getOrderById = async (req: Request, res: Response) => {
  const order = await OrderService.getOrderById(
    paramId(req),
    userId(req),
    req.user!.role === "admin",
  );
  sendResponse(res, 200, req.t("order:fetched"), order);
};

export const createOrder = async (req: Request, res: Response) => {
  const order = await OrderService.createOrder(userId(req), req.body);
  const id = order._id.toString();
  const text = `Your order #${order.order_number} has been received.`;

  const results = await Promise.allSettled([
    order.paymentMethodType === "card" ? scheduleExpiry(id) : Promise.resolve(),
    queueEmail({
      email: req.user!.email,
      subject: "Order Confirmation",
      message: text,
    }),
    notifyOrder(userId(req), "New Order", text, id),
  ]);
  for (const r of results) {
    if (r.status === "rejected")
      logger.error({ err: r.reason }, "After-order task failed");
  }

  sendResponse(res, 201, req.t("order:created"), order);
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  const order = await OrderService.updateOrderStatus(
    paramId(req),
    req.body.status,
  );
  const type = STATUS_TYPES[order.status as keyof typeof STATUS_TYPES];

  if (type) {
    const owner = String((order.user as any)?._id ?? order.user);
    await notifyOrder(
      owner,
      "Order Update",
      `Order #${order.order_number} is now ${order.status}.`,
      paramId(req),
      type,
    );
  }
  sendResponse(res, 200, req.t("order:status_updated"), order);
};

export const updatePaymentStatus = async (req: Request, res: Response) => {
  const order = await OrderService.updatePaymentStatus(
    paramId(req),
    req.body.payment_status,
  );
  sendResponse(res, 200, req.t("order:payment_status_updated"), order);
};

export const cancelOrder = async (req: Request, res: Response) => {
  const order = await OrderService.cancelOrder(paramId(req), userId(req));
  sendResponse(res, 200, req.t("order:cancelled"), order);
};

export const deleteOrder = async (req: Request, res: Response) => {
  await OrderService.deleteOrder(paramId(req));
  sendResponse(res, 200, req.t("order:deleted"));
};
