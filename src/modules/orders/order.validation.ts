import { body, Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(key);
const idRule = param("id").isMongoId().withMessage(msg("order:id_invalid"));
const required = (field: string, key: string) =>
  body(field).notEmpty().withMessage(msg(key));

export const createOrderValidator = [
  body("cartItems")
    .isArray({ min: 1 })
    .withMessage(msg("order:cart_items_min")),
  body("cartItems.*.product")
    .isMongoId()
    .withMessage(msg("order:product_id_invalid")),
  body("cartItems.*.quantity")
    .isInt({ min: 1 })
    .withMessage(msg("order:quantity_min")),
  body("cartItems.*.color")
    .optional()
    .isString()
    .withMessage(msg("order:color_invalid")),
  required("shippingAddress", "order:shipping_address_required"),
  required("shippingAddress.phone", "order:phone_required")
    .bail()
    .isMobilePhone(["ar-EG", "ar-SA", "ar-KW"])
    .withMessage(msg("order:phone_invalid")),
  required("shippingAddress.city", "order:city_required"),
  required("shippingAddress.details", "order:details_required"),
  body("shippingAddress.postalCode")
    .optional()
    .isPostalCode("any")
    .withMessage(msg("order:postal_code_invalid")),
  body("paymentMethodType")
    .optional()
    .isIn(["card", "cash"])
    .withMessage(msg("order:payment_method_invalid")),
  body("coupon_code")
    .optional()
    .isString()
    .withMessage(msg("order:coupon_code_invalid")),
  body("notes").optional().isString().withMessage(msg("order:notes_invalid")),
  body("shipping_method")
    .isMongoId()
    .withMessage(msg("order:shipping_method_invalid")),
  validatorMiddleware,
];

export const updateOrderStatusValidator = [
  idRule,
  body("status")
    .isIn([
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "failed",
    ])
    .withMessage(msg("order:status_invalid")),
  validatorMiddleware,
];

export const updatePaymentStatusValidator = [
  idRule,
  body("payment_status")
    .isIn(["pending", "paid", "failed", "refunded"])
    .withMessage(msg("order:payment_status_invalid")),
  validatorMiddleware,
];

export const getOrderValidator = [idRule, validatorMiddleware];
export const cancelOrderValidator = getOrderValidator;
export const deleteOrderValidator = getOrderValidator;
