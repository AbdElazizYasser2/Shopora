import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import { calculateDiscount } from "../coupons/coupon.service.ts";
import Product from "../products/product.model.ts";
import { calculateShippingCost } from "../shipping-methods/shippingMethod.service.ts";
import { ICartItem, IOrder } from "./order.interface.ts";
import Order from "./order.model.ts";

const TAX_RATE = 0.14;
const FILTERS = ["status", "payment_status", "paymentMethodType", "total"];

const TRANSITIONS: Record<string, string[]> = {
  pending: ["processing", "cancelled", "failed"],
  processing: ["shipped", "cancelled", "failed"],
  shipped: ["delivered", "failed"],
};

const round = (n: number) => Math.round(n * 100) / 100;

const restoreStock = async (items: ICartItem[]) => {
  for (const item of items) {
    const id = (item.product as any)?._id ?? item.product;
    if (!id) continue;
    await Product.updateOne(
      { _id: id, track_inventory: true },
      { $inc: { quantity: item.quantity } },
    );
  }
};

const listOrders = async (
  queryString: QueryString,
  base: Record<string, string> = {},
) => {
  const features = new ApiFeatures<IOrder>(
    Order.find(base),
    queryString,
  ).filter(base.user ? FILTERS : [...FILTERS, "user"]);

  const total = await features.query.clone().countDocuments();
  const orders = await features.sort().limitFields().paginate(total).query;

  return {
    results: orders.length,
    pagination: features.paginationResult,
    data: orders,
  };
};

export const getAllOrders = (query: QueryString) => listOrders(query);

export const getUserOrders = (userId: string, query: QueryString) =>
  listOrders(query, { user: userId });

export const getOrderById = async (
  id: string,
  userId: string,
  isAdmin: boolean,
) => {
  const order = await Order.findOne({
    _id: id,
    ...(!isAdmin && { user: userId }),
  });
  if (!order) throw new ApiError("order:not_found", 404, { id });
  return order;
};

export const createOrder = async (
  userId: string,
  data: {
    cartItems: ICartItem[];
    shippingAddress: IOrder["shippingAddress"];
    shipping_method: string;
    paymentMethodType?: IOrder["paymentMethodType"];
    coupon_code?: string;
    notes?: string;
  },
) => {
  const items: ICartItem[] = [];

  try {
    for (const {
      product: productId,
      quantity: rawQty,
      color,
    } of data.cartItems) {
      const quantity = Number(rawQty);
      const product = await Product.findOne({
        _id: productId,
        is_active: true,
      });
      if (!product)
        throw new ApiError("order:product_not_found", 404, { id: productId });

      if (product.track_inventory) {
        const result = await Product.updateOne(
          { _id: productId, quantity: { $gte: quantity } },
          { $inc: { quantity: -quantity } },
        );
        if (!result.modifiedCount) {
          throw new ApiError("order:out_of_stock", 400, {
            name: product.name,
            quantity: product.quantity,
          });
        }
      }

      items.push({
        product: productId,
        quantity,
        color,
        price: product.price,
        total: round(product.price * quantity),
      });
    }

    const subtotal = round(items.reduce((sum, item) => sum + item.total!, 0));
    const tax = round(subtotal * TAX_RATE);
    const shipping_cost = await calculateShippingCost(
      data.shipping_method,
      subtotal,
    );

    const applied = data.coupon_code
      ? await calculateDiscount(data.coupon_code, subtotal)
      : undefined;
    const discount = applied?.discount ?? 0;

    const order = await Order.create({
      order_number: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user: userId,
      cartItems: items,
      shippingAddress: data.shippingAddress,
      paymentMethodType: data.paymentMethodType,
      notes: data.notes,
      subtotal,
      tax,
      shipping_cost,
      discount,
      coupon_code: applied?.coupon.name ?? null,
      total: round(subtotal + tax + shipping_cost - discount),
    });

    if (applied) {
      await applied.coupon
        .updateOne({ $inc: { used_count: 1 } })
        .catch(console.error);
    }

    return order;
  } catch (error) {
    await restoreStock(items);
    throw error;
  }
};

export const updateOrderStatus = async (
  id: string,
  status: IOrder["status"],
) => {
  const current = await Order.findById(id);
  if (!current) throw new ApiError("order:not_found", 404, { id });

  if (!TRANSITIONS[current.status]?.includes(status)) {
    throw new ApiError("order:status_invalid", 400);
  }

  const order = await Order.findOneAndUpdate(
    { _id: id, status: current.status },
    {
      status,
      ...(status === "shipped" && { shipped_at: new Date() }),
      ...(status === "delivered" && { delivered_at: new Date() }),
    },
    { new: true },
  );
  if (!order) throw new ApiError("order:status_invalid", 409);

  if (["cancelled", "failed"].includes(status))
    await restoreStock(order.cartItems);
  return order;
};

export const updatePaymentStatus = async (
  id: string,
  payment_status: IOrder["payment_status"],
) => {
  const order = await Order.findByIdAndUpdate(
    id,
    {
      payment_status,
      ...(payment_status === "paid" && { paid_at: new Date() }),
    },
    { new: true },
  );
  if (!order) throw new ApiError("order:not_found", 404, { id });
  return order;
};

export const cancelOrder = async (id: string, userId: string) => {
  const order = await Order.findOneAndUpdate(
    { _id: id, user: userId, status: { $in: ["pending", "processing"] } },
    { status: "cancelled" },
    { new: true },
  );

  if (!order) {
    if (await Order.exists({ _id: id, user: userId })) {
      throw new ApiError("order:cannot_cancel", 400);
    }
    throw new ApiError("order:not_found", 404, { id });
  }

  await restoreStock(order.cartItems);
  return order;
};

export const deleteOrder = async (id: string) => {
  const order = await Order.findById(id);
  if (!order) throw new ApiError("order:not_found", 404, { id });

  if (!["delivered", "cancelled", "failed"].includes(order.status)) {
    throw new ApiError("order:cannot_delete", 400);
  }

  await Order.updateOne(
    { _id: id },
    { is_deleted: true, deleted_at: new Date() },
  );
};
