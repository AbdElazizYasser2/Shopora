import { Router } from "express";
import { protect } from "../../middlewares/auth.middleware.ts";
import {
  addProductToWishlist,
  clearWishlist,
  getWishlist,
  removeProductFromWishlist,
} from "./wishlist.controller.ts";
import {
  addProductToWishlistValidator,
  removeProductFromWishlistValidator,
} from "./wishlist.validation.ts";

const router = Router();

router.use(protect);

router.get("/", getWishlist);
router.delete("/clear", clearWishlist);

router
  .route("/:productId")
  .post(addProductToWishlistValidator, addProductToWishlist)
  .delete(removeProductFromWishlistValidator, removeProductFromWishlist);

export default router;
