import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import { getRecommendations } from "./recommendation.service.ts";

export const getMyRecommendations = async (req: Request, res: Response) => {
  const result = await getRecommendations(
    req.user!._id.toString(),
    req.language || "ar",
  );
  sendResponse(res, 200, req.t("recommendation:fetched"), result);
};
