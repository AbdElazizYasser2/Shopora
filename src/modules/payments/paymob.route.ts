import crypto from "crypto";
import { Request, Response, Router } from "express";
import { NOTIFICATION_TYPES } from "../../constants/notification.ts";
import { PAYMENT_METHODS, PAYMENT_STATUS } from "../../constants/payment.ts";
import { protect } from "../../middlewares/auth.middleware.ts";
import { paymentLimiter } from "../../middlewares/rate-Limit.middleware.ts";
import { PAYMENT_WINDOW } from "../../queues/order.queue.ts";
import { notifyOrder } from "../../services/notify.service.ts";
import { createIntention, isValidHmac } from "../../services/paymob.service.ts";
import ApiError from "../../utils/ApiError.ts";
import logger from "../../utils/logger.ts";
import sendResponse from "../../utils/sendResponse.ts";
import Order from "../orders/order.model.ts";
import Transaction from "./payment.model.ts";

const checkout = async (req: Request, res: Response) => {
  const order = await Order.findOne({
    _id: req.params.orderId as string,
    user: req.user!._id,
    paymentMethodType: "card",
    status: "pending",
    payment_status: { $ne: "paid" },
  }).lean();
  if (!order) throw new ApiError("payment:not_payable", 400);

  const left = (order as any).createdAt.getTime() + PAYMENT_WINDOW - Date.now();
  const expiration = Math.floor(left / 1000) - 60;
  if (expiration < 60) throw new ApiError("payment:not_payable", 400);

  const transaction = await Transaction.create({
    order: order._id,
    user: req.user!._id,
    payment_method: PAYMENT_METHODS.CARD,
    amount: order.total,
    currency: order.currency,
    transaction_id: `TXN-${crypto.randomUUID()}`,
  });

  const { first_name, last_name, email } = req.user!;
  const url = await createIntention({
    amount: Math.round(order.total * 100),
    currency: order.currency,
    payment_methods: [Number(process.env.PAYMOB_INTEGRATION_ID)],
    billing_data: {
      first_name,
      last_name,
      email,
      phone_number: order.shippingAddress.phone,
    },
    special_reference: transaction.transaction_id,
    expiration,
    notification_url: `${process.env.API_URL}/api/v1/paymob/webhook`,
    redirection_url: `${process.env.CLIENT_URL}/payment-result`,
  });

  sendResponse(res, 201, req.t("payment:checkout_created"), { url });
};

const webhook = async (req: Request, res: Response) => {
  const obj = req.body?.obj;
  if (!obj || !isValidHmac(obj, String(req.query.hmac ?? "")))
    return void res.sendStatus(401);
  if (req.body.type !== "TRANSACTION" || obj.pending)
    return void res.sendStatus(200);

  const transaction = await Transaction.findOne({
    transaction_id: obj.order?.merchant_order_id,
  });
  if (
    !transaction ||
    obj.amount_cents !== Math.round(transaction.amount * 100)
  ) {
    logger.warn({ paymobId: obj.id }, "Unmatched payment callback");
    return void res.sendStatus(200);
  }

  if (obj.is_refunded || obj.is_voided) {
    logger.warn({ paymobId: obj.id }, "Refund/void received, review manually");
    return void res.sendStatus(200);
  }

  if (!obj.success) {
    await Transaction.updateOne(
      { _id: transaction._id, status: PAYMENT_STATUS.PENDING },
      { status: PAYMENT_STATUS.FAILED },
    );
    return void res.sendStatus(200);
  }

  await Transaction.updateOne(
    { _id: transaction._id, status: { $ne: PAYMENT_STATUS.SUCCESS } },
    {
      status: PAYMENT_STATUS.SUCCESS,
      paid_at: new Date(),
      payment_result: { id: String(obj.id) },
    },
  );

  const order = await Order.findOneAndUpdate(
    { _id: transaction.order, payment_status: { $ne: "paid" } },
    {
      payment_status: "paid",
      paid_at: new Date(),
      transaction_id: transaction.transaction_id,
    },
    { new: true },
  );
  if (!order) return void res.sendStatus(200);

  if (order.status === "cancelled") {
    logger.error(
      { orderId: order.id },
      "Paid a cancelled order, refund needed",
    );
  } else {
    await Order.updateOne(
      { _id: order._id, status: "pending" },
      { status: "processing" },
    );
    await notifyOrder(
      String(transaction.user),
      "Payment Successful",
      `Payment for order #${order.order_number} was received.`,
      order.id,
      NOTIFICATION_TYPES.PAYMENT_SUCCESS,
    );
  }
  res.sendStatus(200);
};

const router = Router();

router.post("/webhook", webhook);
router.post("/checkout/:orderId", paymentLimiter, protect, checkout);

export default router;
