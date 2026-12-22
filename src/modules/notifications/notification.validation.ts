import { Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";

const idRule = param("id")
  .isMongoId()
  .withMessage((_: unknown, { req }: Meta) =>
    (req as any).t("notification:id_invalid"),
  );

export const getNotificationValidator = [idRule, validatorMiddleware];
export const deleteNotificationValidator = [idRule, validatorMiddleware];
