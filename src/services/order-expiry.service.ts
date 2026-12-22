import { NOTIFICATION_TYPES } from "../constants/notification.ts";
import Coupon from "../modules/coupons/coupon.model.ts";
import Order from "../modules/orders/order.model.ts";
import Product from "../modules/products/product.model.ts";
import { notifyOrder } from "./notify.service.ts";

export const expireOrder = async (orderId: string) => {
  const order = await Order.findOneAndUpdate(
    {
      _id: orderId,
      paymentMethodType: "card",
      status: "pending",
      payment_status: { $ne: "paid" },
    },
    { status: "cancelled" },
    { new: true },
  );
  if (!order) return;

  for (const item of order.cartItems) {
    const id = (item.product as any)?._id ?? item.product;
    if (id) {
      await Product.updateOne(
        { _id: id, track_inventory: true },
        { $inc: { quantity: item.quantity } },
      );
    }
  }

  if (order.coupon_code) {
    await Coupon.updateOne(
      { name: order.coupon_code },
      { $inc: { used_count: -1 } },
    );
  }

  const userId = String((order.user as any)?._id ?? order.user);
  await notifyOrder(
    userId,
    "Order Cancelled",
    `Order #${order.order_number} was cancelled due to non-payment.`,
    orderId,
    NOTIFICATION_TYPES.ORDER_CANCELLED,
  );
};
