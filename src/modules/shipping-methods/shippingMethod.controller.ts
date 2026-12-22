import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as ShippingMethodService from "./shippingMethod.service.ts";

const paramId = (req: Request) => req.params.id as string;

export const getAllShippingMethods = async (req: Request, res: Response) => {
  const result = await ShippingMethodService.getAllShippingMethods();
  sendResponse(res, 200, req.t("shippingMethod:all_fetched"), result);
};

export const getShippingMethodById = async (req: Request, res: Response) => {
  const method = await ShippingMethodService.getShippingMethodById(
    paramId(req),
  );
  sendResponse(res, 200, req.t("shippingMethod:fetched"), method);
};

export const createShippingMethod = async (req: Request, res: Response) => {
  const method = await ShippingMethodService.createShippingMethod(req.body);
  sendResponse(res, 201, req.t("shippingMethod:created"), method);
};

export const updateShippingMethod = async (req: Request, res: Response) => {
  const method = await ShippingMethodService.updateShippingMethod(
    paramId(req),
    req.body,
  );
  sendResponse(res, 200, req.t("shippingMethod:updated"), method);
};

export const deleteShippingMethod = async (req: Request, res: Response) => {
  await ShippingMethodService.deleteShippingMethod(paramId(req));
  sendResponse(res, 200, req.t("shippingMethod:deleted"));
};
