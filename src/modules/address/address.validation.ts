import { body, Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(key);
const idRule = param("id").isMongoId().withMessage(msg("address:id_invalid"));

const requiredFields = [
  "first_name",
  "last_name",
  "phone",
  "address_line1",
  "city",
  "postal_code",
];

const optionalRules = [
  body("email")
    .optional()
    .isEmail()
    .withMessage(msg("validation:email_invalid")),
  body("phone")
    .optional()
    .isMobilePhone(["ar-EG", "ar-SA", "ar-KW"])
    .withMessage(msg("address:phone_invalid")),
  body("type")
    .optional()
    .isIn(["shipping", "billing", "both"])
    .withMessage(msg("address:type_invalid")),
  body("is_default")
    .optional()
    .isBoolean()
    .withMessage(msg("address:is_default_invalid")),
];

export const createAddressValidator = [
  ...requiredFields.map((field) =>
    body(field)
      .trim()
      .notEmpty()
      .withMessage(msg(`address:${field}_required`)),
  ),
  ...optionalRules,
  validatorMiddleware,
];

export const updateAddressValidator = [
  idRule,
  ...requiredFields.map((field) =>
    body(field)
      .optional()
      .trim()
      .notEmpty()
      .withMessage(msg(`address:${field}_required`)),
  ),
  ...optionalRules,
  validatorMiddleware,
];

export const getAddressValidator = [idRule, validatorMiddleware];
export const deleteAddressValidator = [idRule, validatorMiddleware];
