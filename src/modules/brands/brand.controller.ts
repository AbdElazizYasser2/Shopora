import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as BrandService from "./brand.service.ts";

export const getAllBrands = async (req: Request, res: Response) => {
  const result = await BrandService.getAllBrands(req.query);
  sendResponse(res, 200, req.t("brand:all_fetched"), result);
};

export const getBrandById = async (req: Request, res: Response) => {
  const brand = await BrandService.getBrandById(req.params.id as string);
  sendResponse(res, 200, req.t("brand:fetched"), brand);
};

export const createBrand = async (req: Request, res: Response) => {
  const brand = await BrandService.createBrand(req.body ?? {}, req.file);
  sendResponse(res, 201, req.t("brand:created"), brand);
};

export const updateBrand = async (req: Request, res: Response) => {
  const brand = await BrandService.updateBrand(
    req.params.id as string,
    req.body ?? {},
    req.file,
  );
  sendResponse(res, 200, req.t("brand:updated"), brand);
};

export const deleteBrand = async (req: Request, res: Response) => {
  await BrandService.deleteBrand(req.params.id as string);
  sendResponse(res, 200, req.t("brand:deleted"));
};
