import { body, Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";
import Brand from "./brand.model.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(key);

const idRule = param("id").isMongoId().withMessage(msg("brand:id_invalid"));

const nameRule = () =>
  body("name")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage(msg("brand:name_length"))
    .bail()
    .custom(async (val: string, { req }) => {
      const existing = await Brand.findOne({ name: val });
      if (existing && existing.id !== req.params?.id)
        throw new Error((req as any).t("brand:name_exists"));
      return true;
    });

const optionalRules = [
  body("website")
    .optional()
    .isURL()
    .withMessage(msg("brand:website_invalid"))
    .isLength({ max: 255 })
    .withMessage(msg("brand:website_invalid")),
  body("description")
    .optional()
    .isString()
    .withMessage(msg("brand:description_invalid")),
  body("is_active")
    .optional()
    .isBoolean()
    .withMessage(msg("brand:is_active_invalid")),
];

export const createBrandValidator = [
  body("name").notEmpty().withMessage(msg("brand:name_required")),
  nameRule(),
  ...optionalRules,
  validatorMiddleware,
];

export const updateBrandValidator = [
  idRule,
  nameRule().optional(),
  ...optionalRules,
  validatorMiddleware,
];
export const getBrandValidator = [idRule, validatorMiddleware];
export const deleteBrandValidator = [idRule, validatorMiddleware];
