import { body, Meta } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(key);
const required = (field: string, key: string) =>
  body(field)
    .notEmpty()
    .withMessage(msg(`validation:${key}`))
    .bail();

const email = required("email", "email_required")
  .isEmail()
  .withMessage(msg("validation:email_invalid"));

const resetCode = required("resetCode", "reset_code_required")
  .isNumeric()
  .withMessage(msg("validation:reset_code_numeric"))
  .isLength({ min: 6, max: 6 })
  .withMessage(msg("validation:reset_code_digits"));

const newPassword = (field: string, key: string) =>
  required(field, key)
    .isString()
    .bail()
    .isLength({ min: 8 })
    .withMessage(msg("validation:password_too_short"));

const confirm = (field: string) =>
  required("passwordConfirm", "password_confirm_required").custom(
    (val, { req }) => {
      if (val !== req.body[field])
        throw new Error((req as any).t("validation:password_confirm_mismatch"));
      return true;
    },
  );

export const registerValidator = [
  required("first_name", "first_name_required")
    .isLength({ min: 2 })
    .withMessage(msg("validation:first_name_too_short")),
  required("last_name", "last_name_required")
    .isLength({ min: 2 })
    .withMessage(msg("validation:last_name_too_short")),
  email,
  newPassword("password", "password_required"),
  confirm("password"),
  body("phone")
    .optional()
    .isMobilePhone(["ar-EG", "ar-SA", "ar-KW"])
    .withMessage(msg("validation:phone_invalid")),
  validatorMiddleware,
];

export const loginValidator = [
  email,
  required("password", "password_required").isString(),
  validatorMiddleware,
];

export const forgotPasswordValidator = [email, validatorMiddleware];
export const verifyResetCodeValidator = [email, resetCode, validatorMiddleware];

export const resetPasswordValidator = [
  email,
  resetCode,
  newPassword("newPassword", "password_new_required"),
  confirm("newPassword"),
  validatorMiddleware,
];

export const changePasswordValidator = [
  required("currentPassword", "password_current_required").isString(),
  newPassword("newPassword", "password_new_required"),
  confirm("newPassword"),
  validatorMiddleware,
];
