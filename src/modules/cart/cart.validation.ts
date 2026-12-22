import { body, Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(key);
const itemIdRule = param("itemId")
  .isMongoId()
  .withMessage(msg("cart:item_id_invalid"));

export const addItemToCartValidator = [
  body("productId").isMongoId().withMessage(msg("cart:product_id_invalid")),
  body("quantity")
    .optional()
    .isInt({ min: 1 })
    .withMessage(msg("cart:quantity_invalid")),
  body("color").optional().isString().withMessage(msg("cart:color_invalid")),
  validatorMiddleware,
];

export const updateCartItemValidator = [
  itemIdRule,
  body("quantity").isInt({ min: 1 }).withMessage(msg("cart:quantity_invalid")),
  validatorMiddleware,
];

export const removeCartItemValidator = [itemIdRule, validatorMiddleware];
