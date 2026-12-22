import { body, Meta, param } from "express-validator";
import { COUPON_TYPES } from "../../constants/coupon.ts";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";
import Coupon from "./coupon.model.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(`coupon:${key}`);
const idRule = param("id").isMongoId().withMessage(msg("id_invalid"));

const rules = {
  name: () =>
    body("name")
      .isString()
      .withMessage(msg("name_string"))
      .bail()
      .trim()
      .isLength({ min: 3, max: 50 })
      .withMessage(msg("name_length"))
      .bail()
      .custom(async (val: string, { req }) => {
        const existing = await Coupon.findOne({ name: val.toUpperCase() });
        if (existing && existing.id !== req.params?.id) {
          throw new Error((req as any).t("coupon:name_exists"));
        }
        return true;
      }),
  discount: () =>
    body("discount").isFloat({ min: 1 }).withMessage(msg("discount_min")),
  start_at: () =>
    body("start_at").isISO8601().withMessage(msg("start_at_invalid")),
  expire_at: () =>
    body("expire_at").isISO8601().withMessage(msg("expire_at_invalid")),
};

const optionalRules = [
  body("type")
    .optional()
    .isIn(Object.values(COUPON_TYPES))
    .withMessage(msg("type_invalid")),
  body("is_active")
    .optional()
    .isBoolean()
    .withMessage(msg("is_active_invalid")),
];

export const createCouponValidator = [
  body("name").notEmpty().withMessage(msg("name_required")),
  body("discount").notEmpty().withMessage(msg("discount_required")),
  body("start_at").notEmpty().withMessage(msg("start_at_required")),
  body("expire_at").notEmpty().withMessage(msg("expire_at_required")),
  ...Object.values(rules).map((rule) => rule()),
  ...optionalRules,
  validatorMiddleware,
];

export const updateCouponValidator = [
  idRule,
  ...Object.values(rules).map((rule) => rule().optional()),
  ...optionalRules,
  validatorMiddleware,
];

export const getCouponValidator = [idRule, validatorMiddleware];
export const deleteCouponValidator = [idRule, validatorMiddleware];

export const applyCouponValidator = [
  body("code").isString().bail().notEmpty().withMessage(msg("code_required")),
  validatorMiddleware,
];
