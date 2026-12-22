import { Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";
import Product from "../products/product.model.ts";

const idRule = () =>
  param("productId")
    .isMongoId()
    .withMessage((_: unknown, { req }: Meta) =>
      (req as any).t("wishlist:product_id_invalid"),
    );

export const addProductToWishlistValidator = [
  idRule()
    .bail()
    .custom(async (val: string, { req }) => {
      if (!(await Product.exists({ _id: val, is_active: true }))) {
        throw new Error(
          (req as any).t("wishlist:product_not_found", { id: val }),
        );
      }
      return true;
    }),
  validatorMiddleware,
];

export const removeProductFromWishlistValidator = [
  idRule(),
  validatorMiddleware,
];
