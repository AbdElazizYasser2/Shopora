import { Router } from "express";
import { protect, restrictTo } from "../../middlewares/auth.middleware.ts";
import {
  createReview,
  deleteReview,
  getAllReviews,
  getProductReviews,
  getReviewById,
  updateReview,
} from "./review.controller.ts";
import {
  createReviewValidator,
  deleteReviewValidator,
  getReviewValidator,
  productReviewsValidator,
  updateReviewValidator,
} from "./review.validation.ts";

const router = Router();

router
  .route("/")
  .get(protect, restrictTo("admin"), getAllReviews)
  .post(protect, restrictTo("customer"), createReviewValidator, createReview);

router.get("/product/:productId", productReviewsValidator, getProductReviews);

router
  .route("/:id")
  .get(getReviewValidator, getReviewById)
  .put(protect, restrictTo("customer"), updateReviewValidator, updateReview)
  .delete(
    protect,
    restrictTo("customer", "admin"),
    deleteReviewValidator,
    deleteReview,
  );

export default router;
