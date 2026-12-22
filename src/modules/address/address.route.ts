import { Router } from "express";
import { protect, restrictTo } from "../../middlewares/auth.middleware.ts";
import {
  createAddress,
  deleteAddress,
  getAddressById,
  getAllAddresses,
  getMyAddresses,
  updateAddress,
} from "./address.controller.ts";
import {
  createAddressValidator,
  deleteAddressValidator,
  getAddressValidator,
  updateAddressValidator,
} from "./address.validation.ts";

const router = Router();

router.use(protect);

router
  .route("/")
  .get(restrictTo("admin"), getAllAddresses)
  .post(createAddressValidator, createAddress);

router.get("/my-addresses", getMyAddresses);

router
  .route("/:id")
  .get(getAddressValidator, getAddressById)
  .put(updateAddressValidator, updateAddress)
  .delete(deleteAddressValidator, deleteAddress);

export default router;
