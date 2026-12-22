import { body, Meta, param } from "express-validator";
import { PAYMENT_METHODS, PAYMENT_STATUS } from "../../constants/payment.ts";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(`payment:${key}`);
const idRule = param("id").isMongoId().withMessage(msg("id_invalid"));

export const createTransactionValidator = [
  body("order").isMongoId().withMessage(msg("order_id_invalid")),
  body("payment_method")
    .isIn(Object.values(PAYMENT_METHODS))
    .withMessage(msg("method_invalid")),
  validatorMiddleware,
];

export const updateTransactionStatusValidator = [
  idRule,
  body("status")
    .isIn(Object.values(PAYMENT_STATUS))
    .withMessage(msg("status_invalid")),
  body("payment_result.id")
    .optional()
    .isString()
    .withMessage(msg("result_id_invalid")),
  body("payment_result.status")
    .optional()
    .isString()
    .withMessage(msg("result_status_invalid")),
  body("payment_result.update_time")
    .optional()
    .isString()
    .withMessage(msg("result_time_invalid")),
  body("payment_result.email_address")
    .optional()
    .isEmail()
    .withMessage(msg("result_email_invalid")),
  validatorMiddleware,
];

export const getTransactionValidator = [idRule, validatorMiddleware];

export const getOrderTransactionsValidator = [
  param("orderId").isMongoId().withMessage(msg("order_id_invalid")),
  validatorMiddleware,
];
