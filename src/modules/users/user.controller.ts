import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as UserService from "./user.service.ts";

const paramId = (req: Request) => req.params.id as string;
const currentId = (req: Request) => req.user!._id.toString();

export const getAllUsers = async (req: Request, res: Response) => {
  const result = await UserService.getAllUsers(req.query);
  sendResponse(res, 200, req.t("user:all_fetched"), result);
};

export const getUserById = async (req: Request, res: Response) => {
  const user = await UserService.getUserById(paramId(req));
  sendResponse(res, 200, req.t("user:fetched"), user);
};

export const createUser = async (req: Request, res: Response) => {
  const user = await UserService.createUser(req.body, req.file);
  sendResponse(res, 201, req.t("user:created"), user);
};

export const updateUser = async (req: Request, res: Response) => {
  const user = await UserService.updateUser(
    paramId(req),
    req.body ?? {},
    currentId(req),
    req.file,
  );
  sendResponse(res, 200, req.t("user:updated"), user);
};

export const changeUserPassword = async (req: Request, res: Response) => {
  await UserService.changeUserPassword(paramId(req), req.body.password);
  sendResponse(res, 200, req.t("user:password_changed"));
};

export const deleteUser = async (req: Request, res: Response) => {
  await UserService.deleteUser(paramId(req), currentId(req));
  sendResponse(res, 200, req.t("user:deleted"));
};
