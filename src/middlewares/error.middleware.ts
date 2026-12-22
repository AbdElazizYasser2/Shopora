import { NextFunction, Request, Response } from "express";
import ApiError from "../utils/ApiError.ts";

const handleCastErrorDB = (err: any): ApiError =>
  new ApiError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateFieldsDB = (err: any): ApiError => {
  const field = Object.keys(err.keyValue ?? {})[0] ?? "field";
  const value = err.keyValue?.[field];
  return new ApiError(`${field}: ${value} already exists`, 400);
};

const handleValidationErrorDB = (err: any): ApiError => {
  const errors = Object.values(err.errors).map((el: any) => el.message);
  return new ApiError(`Invalid input data: ${errors.join(", ")}`, 400);
};

const normalizeError = (err: any): ApiError | null => {
  if (err.name === "CastError") return handleCastErrorDB(err);
  if (err.code === 11000) return handleDuplicateFieldsDB(err);
  if (err.name === "ValidationError") return handleValidationErrorDB(err);
  if (err.name === "JsonWebTokenError")
    return new ApiError("Invalid token, please login again", 401);
  if (err.name === "TokenExpiredError")
    return new ApiError("Token expired, please login again", 401);
  if (err.name === "MulterError") return new ApiError(err.message, 400);
  if (err.isOperational) return err;
  if (err.expose && err.statusCode < 500)
    return new ApiError(err.message, err.statusCode);
  return null;
};

const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.headersSent) return next(err);

  const known = normalizeError(err);
  const statusCode = known?.statusCode ?? 500;
  const isDev = process.env.NODE_ENV === "development";

  if (statusCode >= 500) console.error("ERROR", err);

  const raw =
    known?.message ?? (isDev ? String(err.message) : "Something went wrong");
  const message = req.i18n?.exists(raw) ? req.t(raw, known?.params ?? {}) : raw;

  res.status(statusCode).json({
    status: known?.status ?? "error",
    message,
    ...(isDev && { stack: err.stack, error: err }),
  });
};

export default errorMiddleware;
