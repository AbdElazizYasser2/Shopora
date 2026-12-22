import { Router } from "express";
import { protect } from "../../middlewares/auth.middleware.ts";
import { authLimiter } from "../../middlewares/rate-Limit.middleware.ts";
import {
  changePassword,
  forgotPassword,
  login,
  register,
  resetPassword,
  verifyResetCode,
} from "./auth.controller.ts";
import {
  changePasswordValidator,
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
  verifyResetCodeValidator,
} from "./auth.validation.ts";

import { forgotPasswordLimiter } from "../../middlewares/rate-Limit.middleware.ts";

const router = Router();

router.post("/register", authLimiter, registerValidator, register);
router.post("/login", authLimiter, loginValidator, login);
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  forgotPasswordValidator,
  forgotPassword,
);
router.post(
  "/verify-reset-code",
  authLimiter,
  verifyResetCodeValidator,
  verifyResetCode,
);
router.post(
  "/reset-password",
  authLimiter,
  resetPasswordValidator,
  resetPassword,
);
router.put(
  "/change-password",
  authLimiter,
  protect,
  changePasswordValidator,
  changePassword,
);

export default router;
