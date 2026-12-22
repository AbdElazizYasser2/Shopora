import { Router } from "express";
import {
  applyCoupon,
  createCoupon,
  deleteCoupon,
  getAllCoupons,
  getCouponById,
  updateCoupon,
} from "./coupon.controller.ts";

import { protect, restrictTo } from "../../middlewares/auth.middleware.ts";

import { paymentLimiter } from "../../middlewares/rate-Limit.middleware.ts";
import {
  applyCouponValidator,
  createCouponValidator,
  deleteCouponValidator,
  getCouponValidator,
  updateCouponValidator,
} from "./coupon.validation.ts";

const router = Router();

router
  .route("/")
  .get(protect, restrictTo("admin"), getAllCoupons)
  .post(protect, restrictTo("admin"), createCouponValidator, createCoupon);

router.post(
  "/apply",
  protect,
  paymentLimiter,
  applyCouponValidator,
  applyCoupon,
);

router
  .route("/:id")
  .get(protect, restrictTo("admin"), getCouponValidator, getCouponById)
  .put(protect, restrictTo("admin"), updateCouponValidator, updateCoupon)
  .delete(protect, restrictTo("admin"), deleteCouponValidator, deleteCoupon);

export default router;
