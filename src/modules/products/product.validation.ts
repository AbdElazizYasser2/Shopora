import { body, check, Meta, param } from "express-validator";
import { STOCK_STATUS } from "../../constants/product.ts";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";
import Brand from "../brands/brand.model.ts";
import Category from "../categories/category.model.ts";
import Product from "./product.model.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(key);
const fail = (req: unknown, key: string, params = {}) =>
  new Error((req as any).t(key, params));

const idRule = (name: string, key: string) =>
  param(name).isMongoId().withMessage(msg(key));

const nameRule = () =>
  body("name")
    .isString()
    .withMessage(msg("product:name_string"))
    .bail()
    .trim()
    .isLength({ min: 3 })
    .withMessage(msg("product:name_too_short"))
    .bail()
    .custom(async (val: string, { req }) => {
      const existing = await Product.findOne({ name: val });
      if (existing && existing.id !== req.params?.id)
        throw fail(req, "product:name_exists");
      return true;
    });

const skuRule = () =>
  body("sku")
    .isString()
    .bail()
    .trim()
    .custom(async (val: string, { req }) => {
      const existing = await Product.findOne({ sku: val.toUpperCase() });
      if (existing && existing.id !== req.params?.id)
        throw fail(req, "product:sku_exists");
      return true;
    });

const descriptionRule = () =>
  body("description")
    .isLength({ min: 20 })
    .withMessage(msg("product:description_too_short"));

const priceRule = () =>
  body("price")
    .isFloat({ min: 0, max: 1000000 })
    .withMessage(msg("product:price_invalid"));

const categoryRule = () =>
  body("category")
    .isMongoId()
    .withMessage(msg("product:category_id_invalid"))
    .bail()
    .custom(async (val: string, { req }) => {
      if (!(await Category.findById(val)))
        throw fail(req, "product:category_not_found", { id: val });
      return true;
    });

const optionalRules = [
  body("compare_price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage(msg("product:compare_price_invalid")),
  body("cost").optional().isFloat({ min: 0 }),
  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage(msg("product:quantity_invalid")),
  body("low_stock_threshold").optional().isInt({ min: 0 }),
  body(["track_inventory", "is_active", "is_featured"]).optional().isBoolean(),
  body("stock_status")
    .optional()
    .isIn(Object.values(STOCK_STATUS))
    .withMessage(msg("product:stock_status_invalid")),
  body("brand")
    .optional()
    .isMongoId()
    .withMessage(msg("product:brand_id_invalid"))
    .bail()
    .custom(async (val: string, { req }) => {
      if (!(await Brand.findById(val)))
        throw fail(req, "product:brand_not_found", { id: val });
      return true;
    }),
];

export const createProductValidator = [
  check("name").notEmpty().withMessage(msg("product:name_required")),
  check("sku").notEmpty().withMessage(msg("product:sku_required")),
  check("description")
    .notEmpty()
    .withMessage(msg("product:description_required")),
  check("price").notEmpty().withMessage(msg("product:price_required")),
  check("category").notEmpty().withMessage(msg("product:category_required")),
  nameRule(),
  skuRule(),
  descriptionRule(),
  priceRule(),
  categoryRule(),
  ...optionalRules,
  validatorMiddleware,
];

export const updateProductValidator = [
  idRule("id", "product:id_invalid"),
  nameRule().optional(),
  skuRule().optional(),
  descriptionRule().optional(),
  priceRule().optional(),
  categoryRule().optional(),
  ...optionalRules,
  validatorMiddleware,
];

export const getProductValidator = [
  idRule("id", "product:id_invalid"),
  validatorMiddleware,
];
export const deleteProductValidator = getProductValidator;
export const categoryIdValidator = [
  idRule("categoryId", "product:category_id_invalid"),
  validatorMiddleware,
];
export const brandIdValidator = [
  idRule("brandId", "product:brand_id_invalid"),
  validatorMiddleware,
];
