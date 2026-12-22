import { Router } from "express";
import { protect } from "../../middlewares/auth.middleware.ts";
import {
  addItemToCart,
  clearCart,
  getCart,
  removeItemFromCart,
  updateCartItemQuantity,
} from "./cart.controller.ts";
import {
  addItemToCartValidator,
  removeCartItemValidator,
  updateCartItemValidator,
} from "./cart.validation.ts";

const router = Router();

router.use(protect);

router
  .route("/")
  .get(getCart)
  .post(addItemToCartValidator, addItemToCart)
  .delete(clearCart);

router
  .route("/:itemId")
  .put(updateCartItemValidator, updateCartItemQuantity)
  .delete(removeCartItemValidator, removeItemFromCart);

export default router;
