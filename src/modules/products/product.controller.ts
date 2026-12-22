import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as ProductService from "./product.service.ts";

const getFiles = (req: Request) =>
  (req.files ?? {}) as ProductService.ProductFiles;

export const getAllProducts = async (req: Request, res: Response) => {
  const result = await ProductService.getAllProducts(req.query);
  sendResponse(res, 200, req.t("product:all_fetched"), result);
};

export const getProductById = async (req: Request, res: Response) => {
  const product = await ProductService.getProductById(req.params.id as string);
  sendResponse(res, 200, req.t("product:fetched"), product);
};

export const createProduct = async (req: Request, res: Response) => {
  const product = await ProductService.createProduct(
    req.body ?? {},
    getFiles(req),
  );
  sendResponse(res, 201, req.t("product:created"), product);
};

export const updateProduct = async (req: Request, res: Response) => {
  const product = await ProductService.updateProduct(
    req.params.id as string,
    req.body ?? {},
    getFiles(req),
  );
  sendResponse(res, 200, req.t("product:updated"), product);
};

export const deleteProduct = async (req: Request, res: Response) => {
  await ProductService.deleteProduct(req.params.id as string);
  sendResponse(res, 200, req.t("product:deleted"));
};

export const getProductsByCategory = async (req: Request, res: Response) => {
  const result = await ProductService.getProductsByCategory(
    req.params.categoryId as string,
    req.query,
  );
  sendResponse(res, 200, req.t("product:by_category_fetched"), result);
};

export const getProductsByBrand = async (req: Request, res: Response) => {
  const result = await ProductService.getProductsByBrand(
    req.params.brandId as string,
    req.query,
  );
  sendResponse(res, 200, req.t("product:by_brand_fetched"), result);
};
