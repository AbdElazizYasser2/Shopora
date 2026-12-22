import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as ReviewService from "./review.service.ts";

const userId = (req: Request) => req.user!._id.toString();
const paramId = (req: Request) => req.params.id as string;

export const getAllReviews = async (req: Request, res: Response) => {
  const result = await ReviewService.getAllReviews(req.query);
  sendResponse(res, 200, req.t("review:all_fetched"), result);
};

export const getProductReviews = async (req: Request, res: Response) => {
  const result = await ReviewService.getProductReviews(
    req.params.productId as string,
    req.query,
  );
  sendResponse(res, 200, req.t("review:product_fetched"), result);
};

export const getReviewById = async (req: Request, res: Response) => {
  const review = await ReviewService.getReviewById(paramId(req));
  sendResponse(res, 200, req.t("review:fetched"), review);
};

export const createReview = async (req: Request, res: Response) => {
  const review = await ReviewService.createReview(userId(req), req.body);
  sendResponse(res, 201, req.t("review:created"), review);
};

export const updateReview = async (req: Request, res: Response) => {
  const review = await ReviewService.updateReview(
    paramId(req),
    userId(req),
    req.body,
  );
  sendResponse(res, 200, req.t("review:updated"), review);
};

export const deleteReview = async (req: Request, res: Response) => {
  await ReviewService.deleteReview(
    paramId(req),
    userId(req),
    req.user!.role as string,
  );
  sendResponse(res, 200, req.t("review:deleted"));
};
