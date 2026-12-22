import { body, Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";
import ShippingMethod from "./shippingMethod.model.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(`shippingMethod:${key}`);
const idRule = param("id").isMongoId().withMessage(msg("id_invalid"));

const nameRule = () =>
  body("name")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .withMessage(msg("name_required"))
    .bail()
    .custom(async (val: string, { req }) => {
      const existing = await ShippingMethod.findOne({ name: val });
      if (existing && existing.id !== req.params?.id) {
        throw new Error((req as any).t("shippingMethod:name_exists"));
      }
      return true;
    });

const costRule = () =>
  body("cost").isFloat({ min: 0 }).withMessage(msg("cost_invalid"));

const optionalRules = [
  body("description").optional().isString(),
  body("free_shipping_threshold")
    .optional({ values: "null" })
    .isFloat({ min: 0 })
    .withMessage(msg("threshold_invalid")),
  body("estimated_days_min")
    .optional()
    .isInt({ min: 0 })
    .withMessage(msg("min_days_invalid")),
  body("estimated_days_max")
    .optional()
    .isInt({ min: 0 })
    .withMessage(msg("max_days_invalid")),
  body("is_active")
    .optional()
    .isBoolean()
    .withMessage(msg("is_active_invalid")),
];

export const createShippingMethodValidator = [
  body("name").notEmpty().withMessage(msg("name_required")),
  body("cost").notEmpty().withMessage(msg("cost_required")),
  nameRule(),
  costRule(),
  ...optionalRules,
  validatorMiddleware,
];

export const updateShippingMethodValidator = [
  idRule,
  nameRule().optional(),
  costRule().optional(),
  ...optionalRules,
  validatorMiddleware,
];

export const getShippingMethodValidator = [idRule, validatorMiddleware];
export const deleteShippingMethodValidator = [idRule, validatorMiddleware];
