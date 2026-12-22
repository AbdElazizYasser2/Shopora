import { Router } from "express";
import { protect, restrictTo } from "../../middlewares/auth.middleware.ts";
import upload from "../../middlewares/upload.middleware.ts";
import {
  changeUserPassword,
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser,
} from "./user.controller.ts";
import {
  changeUserPasswordValidator,
  createUserValidator,
  deleteUserValidator,
  getUserValidator,
  updateUserValidator,
} from "./user.validation.ts";

const router = Router();

router.use(protect, restrictTo("admin"));

router
  .route("/")
  .get(getAllUsers)
  .post(upload.single("avatar"), createUserValidator, createUser);

router
  .route("/:id")
  .get(getUserValidator, getUserById)
  .put(upload.single("avatar"), updateUserValidator, updateUser)
  .delete(deleteUserValidator, deleteUser);

router.put(
  "/:id/change-password",
  changeUserPasswordValidator,
  changeUserPassword,
);

export default router;
