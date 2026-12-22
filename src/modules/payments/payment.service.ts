import crypto from "crypto";
import { PAYMENT_STATUS } from "../../constants/payment.ts";
import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import Order from "../orders/order.model.ts";
import { ITransaction } from "./payment.interface.ts";
import Transaction from "./payment.model.ts";

const FILTERS = ["status", "payment_method", "order", "amount"];

const listTransactions = async (
  queryString: QueryString,
  base: Record<string, string> = {},
) => {
  const features = new ApiFeatures<ITransaction>(
    Transaction.find(base),
    queryString,
  ).filter(base.user ? FILTERS : [...FILTERS, "user"]);

  const total = await features.query.clone().countDocuments();
  const transactions = await features.sort().limitFields().paginate(total)
    .query;

  return {
    results: transactions.length,
    pagination: features.paginationResult,
    data: transactions,
  };
};

export const getAllTransactions = (query: QueryString) =>
  listTransactions(query);

export const getUserTransactions = (userId: string, query: QueryString) =>
  listTransactions(query, { user: userId });

export const getTransactionById = async (
  id: string,
  userId: string,
  isAdmin: boolean,
) => {
  const transaction = await Transaction.findOne({
    _id: id,
    ...(!isAdmin && { user: userId }),
  })
    .populate("order")
    .populate("user", "first_name last_name email");
  if (!transaction) throw new ApiError("payment:not_found", 404, { id });
  return transaction;
};

export const getOrderTransactions = async (
  orderId: string,
  userId: string,
  isAdmin: boolean,
) => {
  const transactions = await Transaction.find({
    order: orderId,
    ...(!isAdmin && { user: userId }),
  });
  return { results: transactions.length, data: transactions };
};

export const createTransaction = async (data: {
  order: string;
  payment_method: ITransaction["payment_method"];
}) => {
  const order = await Order.findById(data.order);
  if (!order) throw new ApiError("order:not_found", 404, { id: data.order });

  if (order.payment_status === "paid")
    throw new ApiError("payment:already_paid", 400);
  if (["cancelled", "failed"].includes(order.status)) {
    throw new ApiError("payment:order_not_payable", 400);
  }

  return Transaction.create({
    order: order._id,
    user: (order.user as any)?._id ?? order.user,
    payment_method: data.payment_method,
    amount: order.total,
    currency: order.currency,
    transaction_id: `TXN-${crypto.randomUUID()}`,
  });
};

export const updateTransactionStatus = async (
  id: string,
  status: ITransaction["status"],
  payment_result?: ITransaction["payment_result"],
) => {
  const transaction = await Transaction.findById(id);
  if (!transaction) throw new ApiError("payment:not_found", 404, { id });

  const current = transaction.status;
  const isRefund = status === PAYMENT_STATUS.REFUNDED;

  if (
    current === PAYMENT_STATUS.REFUNDED ||
    (current === PAYMENT_STATUS.SUCCESS && !isRefund) ||
    (current !== PAYMENT_STATUS.SUCCESS && isRefund)
  ) {
    throw new ApiError("payment:status_invalid", 400);
  }

  transaction.status = status;
  if (payment_result) transaction.payment_result = payment_result;
  if (status === PAYMENT_STATUS.SUCCESS) transaction.paid_at = new Date();
  if (isRefund) transaction.refunded_at = new Date();
  await transaction.save();

  const orderStatus =
    status === PAYMENT_STATUS.SUCCESS
      ? "paid"
      : isRefund
        ? "refunded"
        : String(status) === "failed"
          ? "failed"
          : undefined;

  if (orderStatus) {
    await Order.updateOne(
      {
        _id: transaction.order,
        ...(orderStatus === "failed" && { payment_status: { $ne: "paid" } }),
      },
      {
        payment_status: orderStatus,
        ...(orderStatus === "paid" && {
          paid_at: new Date(),
          transaction_id: transaction.transaction_id,
        }),
      },
    );
  }

  return transaction;
};
