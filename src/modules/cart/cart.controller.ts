import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as CartService from "./cart.service.ts";

const userId = (req: Request) => req.user!._id.toString();

export const getCart = async (req: Request, res: Response) => {
  const cart = await CartService.getCart(userId(req));
  sendResponse(res, 200, req.t("cart:fetched"), cart);
};

export const addItemToCart = async (req: Request, res: Response) => {
  const cart = await CartService.addItemToCart(userId(req), req.body);
  sendResponse(res, 200, req.t("cart:item_added"), cart);
};

export const updateCartItemQuantity = async (req: Request, res: Response) => {
  const cart = await CartService.updateCartItemQuantity(
    userId(req),
    req.params.itemId as string,
    Number(req.body.quantity),
  );
  sendResponse(res, 200, req.t("cart:item_updated"), cart);
};

export const removeItemFromCart = async (req: Request, res: Response) => {
  const cart = await CartService.removeItemFromCart(
    userId(req),
    req.params.itemId as string,
  );
  sendResponse(res, 200, req.t("cart:item_removed"), cart);
};

export const clearCart = async (req: Request, res: Response) => {
  await CartService.clearCart(userId(req));
  sendResponse(res, 200, req.t("cart:cleared"));
};
