import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as WishlistService from "./wishlist.service.ts";

const userId = (req: Request) => req.user!._id.toString();
const productId = (req: Request) => req.params.productId as string;

export const getWishlist = async (req: Request, res: Response) => {
  const wishlist = await WishlistService.getWishlist(userId(req));
  sendResponse(res, 200, req.t("wishlist:fetched"), wishlist);
};

export const addProductToWishlist = async (req: Request, res: Response) => {
  const wishlist = await WishlistService.addProductToWishlist(
    userId(req),
    productId(req),
  );
  sendResponse(res, 200, req.t("wishlist:product_added"), wishlist);
};

export const removeProductFromWishlist = async (
  req: Request,
  res: Response,
) => {
  const wishlist = await WishlistService.removeProductFromWishlist(
    userId(req),
    productId(req),
  );
  sendResponse(res, 200, req.t("wishlist:product_removed"), wishlist);
};

export const clearWishlist = async (req: Request, res: Response) => {
  await WishlistService.clearWishlist(userId(req));
  sendResponse(res, 200, req.t("wishlist:cleared"));
};
