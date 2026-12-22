import { Router } from "express";
import { protect, restrictTo } from "../../middlewares/auth.middleware.ts";
import {
  cacheResponse,
  clearCache,
} from "../../middlewares/cache.middleware.ts";
import upload from "../../middlewares/upload.middleware.ts";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  getCategoryById,
  getSubcategories,
  updateCategory,
} from "./category.controller.ts";
import {
  createCategoryValidator,
  deleteCategoryValidator,
  getCategoryValidator,
  updateCategoryValidator,
} from "./category.validation.ts";

const router = Router();
const admin = [protect, restrictTo("admin")];
const invalidate = clearCache("categories", "products");

router
  .route("/")
  .get(cacheResponse("categories", 300), getAllCategories)
  .post(
    admin,
    invalidate,
    upload.single("image"),
    createCategoryValidator,
    createCategory,
  );

router
  .route("/:id")
  .get(getCategoryValidator, cacheResponse("categories", 300), getCategoryById)
  .put(
    admin,
    invalidate,
    upload.single("image"),
    updateCategoryValidator,
    updateCategory,
  )
  .delete(admin, invalidate, deleteCategoryValidator, deleteCategory);

router.get(
  "/:id/subcategories",
  getCategoryValidator,
  cacheResponse("categories", 300),
  getSubcategories,
);

export default router;
