import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as TransactionService from "./payment.service.ts";

const userId = (req: Request) => req.user!._id.toString();
const isAdmin = (req: Request) => req.user!.role === "admin";

export const getAllTransactions = async (req: Request, res: Response) => {
  const result = await TransactionService.getAllTransactions(req.query);
  sendResponse(res, 200, req.t("payment:all_fetched"), result);
};

export const getUserTransactions = async (req: Request, res: Response) => {
  const result = await TransactionService.getUserTransactions(
    userId(req),
    req.query,
  );
  sendResponse(res, 200, req.t("payment:user_fetched"), result);
};

export const getTransactionById = async (req: Request, res: Response) => {
  const transaction = await TransactionService.getTransactionById(
    req.params.id as string,
    userId(req),
    isAdmin(req),
  );
  sendResponse(res, 200, req.t("payment:fetched"), transaction);
};

export const createTransaction = async (req: Request, res: Response) => {
  const transaction = await TransactionService.createTransaction(req.body);
  sendResponse(res, 201, req.t("payment:created"), transaction);
};

export const updateTransactionStatus = async (req: Request, res: Response) => {
  const transaction = await TransactionService.updateTransactionStatus(
    req.params.id as string,
    req.body.status,
    req.body.payment_result,
  );
  sendResponse(res, 200, req.t("payment:status_updated"), transaction);
};

export const getOrderTransactions = async (req: Request, res: Response) => {
  const result = await TransactionService.getOrderTransactions(
    req.params.orderId as string,
    userId(req),
    isAdmin(req),
  );
  sendResponse(res, 200, req.t("payment:order_fetched"), result);
};
