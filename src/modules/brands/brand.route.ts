import { Router } from "express";
import { protect, restrictTo } from "../../middlewares/auth.middleware.ts";
import upload from "../../middlewares/upload.middleware.ts";
import {
  createBrand,
  deleteBrand,
  getAllBrands,
  getBrandById,
  updateBrand,
} from "./brand.controller.ts";
import {
  createBrandValidator,
  deleteBrandValidator,
  getBrandValidator,
  updateBrandValidator,
} from "./brand.validation.ts";

const router = Router();

router
  .route("/")
  .get(getAllBrands)
  .post(
    protect,
    restrictTo("admin"),
    upload.single("logo"),
    createBrandValidator,
    createBrand,
  );

router
  .route("/:id")
  .get(getBrandValidator, getBrandById)
  .put(
    protect,
    restrictTo("admin"),
    upload.single("logo"),
    updateBrandValidator,
    updateBrand,
  )
  .delete(protect, restrictTo("admin"), deleteBrandValidator, deleteBrand);

export default router;
