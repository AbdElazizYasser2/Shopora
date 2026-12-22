import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as CategoryService from "./category.service.ts";

export const getAllCategories = async (req: Request, res: Response) => {
  const result = await CategoryService.getAllCategories(req.query);
  sendResponse(res, 200, req.t("category:all_fetched"), result);
};

export const getCategoryById = async (req: Request, res: Response) => {
  const category = await CategoryService.getCategoryById(
    req.params.id as string,
  );
  sendResponse(res, 200, req.t("category:fetched"), category);
};

export const getSubcategories = async (req: Request, res: Response) => {
  const result = await CategoryService.getSubcategories(
    req.params.id as string,
  );
  sendResponse(res, 200, req.t("category:subcategories_fetched"), result);
};

export const createCategory = async (req: Request, res: Response) => {
  const category = await CategoryService.createCategory(req.body, req.file);
  sendResponse(res, 201, req.t("category:created"), category);
};

export const updateCategory = async (req: Request, res: Response) => {
  const category = await CategoryService.updateCategory(
    req.params.id as string,
    req.body ?? {},
    req.file,
  );
  sendResponse(res, 200, req.t("category:updated"), category);
};

export const deleteCategory = async (req: Request, res: Response) => {
  await CategoryService.deleteCategory(req.params.id as string);
  sendResponse(res, 200, req.t("category:deleted"));
};
