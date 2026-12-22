import { Router } from "express";
import { protect, restrictTo } from "../../middlewares/auth.middleware.ts";
import {
  cacheResponse,
  clearCache,
} from "../../middlewares/cache.middleware.ts";
import upload from "../../middlewares/upload.middleware.ts";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  getProductsByBrand,
  getProductsByCategory,
  updateProduct,
} from "./product.controller.ts";
import {
  brandIdValidator,
  categoryIdValidator,
  createProductValidator,
  deleteProductValidator,
  getProductValidator,
  updateProductValidator,
} from "./product.validation.ts";

const router = Router();
const admin = [protect, restrictTo("admin")];
const invalidate = clearCache("products");
const productImages = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "images", maxCount: 5 },
]);

router
  .route("/")
  .get(cacheResponse("products"), getAllProducts)
  .post(
    admin,
    invalidate,
    productImages,
    createProductValidator,
    createProduct,
  );

router.get(
  "/category/:categoryId",
  categoryIdValidator,
  cacheResponse("products"),
  getProductsByCategory,
);
router.get(
  "/brand/:brandId",
  brandIdValidator,
  cacheResponse("products"),
  getProductsByBrand,
);

router
  .route("/:id")
  .get(getProductValidator, getProductById)
  .put(admin, invalidate, productImages, updateProductValidator, updateProduct)
  .delete(admin, invalidate, deleteProductValidator, deleteProduct);

export default router;
