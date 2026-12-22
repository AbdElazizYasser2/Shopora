import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as CouponService from "./coupon.service.ts";

const paramId = (req: Request) => req.params.id as string;

export const getAllCoupons = async (req: Request, res: Response) => {
  const result = await CouponService.getAllCoupons(req.query);
  sendResponse(res, 200, req.t("coupon:all_fetched"), result);
};

export const getCouponById = async (req: Request, res: Response) => {
  const coupon = await CouponService.getCouponById(paramId(req));
  sendResponse(res, 200, req.t("coupon:fetched"), coupon);
};

export const createCoupon = async (req: Request, res: Response) => {
  const coupon = await CouponService.createCoupon(req.body);
  sendResponse(res, 201, req.t("coupon:created"), coupon);
};

export const updateCoupon = async (req: Request, res: Response) => {
  const coupon = await CouponService.updateCoupon(paramId(req), req.body);
  sendResponse(res, 200, req.t("coupon:updated"), coupon);
};

export const deleteCoupon = async (req: Request, res: Response) => {
  await CouponService.deleteCoupon(paramId(req));
  sendResponse(res, 200, req.t("coupon:deleted"));
};

export const applyCoupon = async (req: Request, res: Response) => {
  const result = await CouponService.applyCoupon(
    req.user!._id.toString(),
    req.body.code,
  );
  sendResponse(res, 200, req.t("coupon:applied"), result);
};
