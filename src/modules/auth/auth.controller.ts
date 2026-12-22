import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as AuthService from "./auth.service.ts";

export const register = async (req: Request, res: Response) => {
  const result = await AuthService.register(req.body);
  sendResponse(res, 201, req.t("auth:register_success"), result);
};

export const login = async (req: Request, res: Response) => {
  const result = await AuthService.login(req.body.email, req.body.password);
  sendResponse(res, 200, req.t("auth:login_success"), result);
};

export const forgotPassword = async (req: Request, res: Response) => {
  await AuthService.forgotPassword(req.body.email, (key, params) =>
    req.t(key, params ?? {}),
  );
  sendResponse(res, 200, req.t("auth:reset_code_sent"));
};

export const verifyResetCode = async (req: Request, res: Response) => {
  await AuthService.verifyResetCode(req.body.email, req.body.resetCode);
  sendResponse(res, 200, req.t("auth:reset_code_verified"));
};

export const resetPassword = async (req: Request, res: Response) => {
  const { email, resetCode, newPassword } = req.body;
  const result = await AuthService.resetPassword(email, resetCode, newPassword);
  sendResponse(res, 200, req.t("auth:password_reset_success"), result);
};

export const changePassword = async (req: Request, res: Response) => {
  const result = await AuthService.changePassword(
    req.user!._id.toString(),
    req.body.currentPassword,
    req.body.newPassword,
  );
  sendResponse(res, 200, req.t("auth:password_changed"), result);
};
