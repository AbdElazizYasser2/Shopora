import { body, check, Meta } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";
import Category from "./category.model.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(key);

const idRule = check("id").isMongoId().withMessage(msg("category:id_invalid"));

const nameRule = () =>
  body("name")
    .isString()
    .withMessage(msg("category:name_string"))
    .bail()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage(msg("category:name_length"))
    .bail()
    .custom(async (val: string, { req }) => {
      const existing = await Category.findOne({ name: val });
      if (existing && existing.id !== req.params?.id)
        throw new Error((req as any).t("category:name_exists"));
      return true;
    });

const optionalRules = [
  body("parent")
    .optional()
    .isMongoId()
    .withMessage(msg("category:parent_id_invalid"))
    .bail()
    .custom(async (val: string, { req }) => {
      if (val === req.params?.id)
        throw new Error((req as any).t("category:parent_self"));
      if (!(await Category.findById(val))) {
        throw new Error(
          (req as any).t("category:parent_not_found", { id: val }),
        );
      }
      return true;
    }),
  body("description")
    .optional()
    .isString()
    .withMessage(msg("category:description_invalid")),
  body("order")
    .optional()
    .isNumeric()
    .withMessage(msg("category:order_invalid")),
  body("is_active")
    .optional()
    .isBoolean()
    .withMessage(msg("category:is_active_invalid")),
  body("is_featured")
    .optional()
    .isBoolean()
    .withMessage(msg("category:is_featured_invalid")),
];

export const createCategoryValidator = [
  body("name").notEmpty().withMessage(msg("category:name_required")),
  nameRule(),
  ...optionalRules,
  validatorMiddleware,
];

export const updateCategoryValidator = [
  idRule,
  nameRule().optional(),
  ...optionalRules,
  validatorMiddleware,
];
export const getCategoryValidator = [idRule, validatorMiddleware];
export const deleteCategoryValidator = [idRule, validatorMiddleware];
