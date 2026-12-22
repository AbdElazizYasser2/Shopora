import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as AddressService from "./address.service.ts";

const userId = (req: Request) => req.user!._id.toString();
const paramId = (req: Request) => req.params.id as string;

export const getAllAddresses = async (req: Request, res: Response) => {
  const result = await AddressService.getAllAddresses(req.query);
  sendResponse(res, 200, req.t("address:all_fetched"), result);
};

export const getMyAddresses = async (req: Request, res: Response) => {
  const result = await AddressService.getMyAddresses(userId(req));
  sendResponse(res, 200, req.t("address:all_fetched"), result);
};

export const getAddressById = async (req: Request, res: Response) => {
  const address = await AddressService.getAddressById(
    paramId(req),
    userId(req),
  );
  sendResponse(res, 200, req.t("address:fetched"), address);
};

export const createAddress = async (req: Request, res: Response) => {
  const address = await AddressService.createAddress(userId(req), req.body);
  sendResponse(res, 201, req.t("address:created"), address);
};

export const updateAddress = async (req: Request, res: Response) => {
  const address = await AddressService.updateAddress(
    paramId(req),
    userId(req),
    req.body,
  );
  sendResponse(res, 200, req.t("address:updated"), address);
};

export const deleteAddress = async (req: Request, res: Response) => {
  await AddressService.deleteAddress(paramId(req), userId(req));
  sendResponse(res, 200, req.t("address:deleted"));
};
