import { body, Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";
import Product from "../products/product.model.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(`review:${key}`);
const idRule = param("id").isMongoId().withMessage(msg("id_invalid"));

const titleRule = () =>
  body("title")
    .optional()
    .isString()
    .withMessage(msg("title_invalid"))
    .bail()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage(msg("title_invalid"));

const commentRule = () =>
  body("comment")
    .isString()
    .withMessage(msg("comment_invalid"))
    .bail()
    .trim()
    .isLength({ min: 3, max: 500 })
    .withMessage(msg("comment_invalid"));

const ratingRule = () =>
  body("rating").isFloat({ min: 1, max: 5 }).withMessage(msg("rating_invalid"));

export const createReviewValidator = [
  titleRule(),
  body("comment").notEmpty().withMessage(msg("comment_required")),
  commentRule(),
  body("rating").notEmpty().withMessage(msg("rating_required")),
  ratingRule(),
  body("product")
    .isMongoId()
    .withMessage(msg("product_id_invalid"))
    .bail()
    .custom(async (val: string, { req }) => {
      if (!(await Product.findById(val))) {
        throw new Error(
          (req as any).t("review:product_not_found", { id: val }),
        );
      }
      return true;
    }),
  validatorMiddleware,
];

export const updateReviewValidator = [
  idRule,
  titleRule(),
  commentRule().optional(),
  ratingRule().optional(),
  validatorMiddleware,
];

export const getReviewValidator = [idRule, validatorMiddleware];
export const deleteReviewValidator = [idRule, validatorMiddleware];

export const productReviewsValidator = [
  param("productId").isMongoId().withMessage(msg("product_id_invalid")),
  validatorMiddleware,
];
