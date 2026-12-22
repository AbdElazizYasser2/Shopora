import { body, Meta, param } from "express-validator";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";
import User from "./user.model.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(`validation:${key}`);
const idRule = param("id").isMongoId().withMessage(msg("mongo_id_invalid"));

const nameRule = (field: string) =>
  body(field)
    .isString()
    .bail()
    .trim()
    .isLength({ min: 2 })
    .withMessage(msg(`${field}_too_short`));

const emailRule = () =>
  body("email")
    .isEmail()
    .withMessage(msg("email_invalid"))
    .bail()
    .custom(async (val: string, { req }) => {
      const user = await User.findOne({ email: val.toLowerCase() });
      if (user && user.id !== req.params?.id)
        throw new Error((req as any).t("validation:email_in_use"));
      return true;
    });

const passwordRules = [
  body("password")
    .isString()
    .withMessage(msg("password_required"))
    .bail()
    .isLength({ min: 8 })
    .withMessage(msg("password_too_short")),
  body("passwordConfirm").custom((val, { req }) => {
    if (val !== req.body.password) {
      throw new Error((req as any).t("validation:password_confirm_mismatch"));
    }
    return true;
  }),
];

const optionalRules = [
  body("phone")
    .optional()
    .isMobilePhone(["ar-EG", "ar-SA", "ar-KW"])
    .withMessage(msg("phone_invalid")),
  body("role")
    .optional()
    .isIn(["customer", "vendor"])
    .withMessage(msg("role_invalid")),
  body("gender")
    .optional()
    .isIn(["male", "female"])
    .withMessage(msg("gender_invalid")),
  body("status")
    .optional()
    .isIn(["active", "inactive", "pending", "banned"])
    .withMessage(msg("status_invalid")),
  body("birth_date").optional().isISO8601(),
];

export const createUserValidator = [
  body("first_name").notEmpty().withMessage(msg("first_name_required")),
  body("last_name").notEmpty().withMessage(msg("last_name_required")),
  body("email").notEmpty().withMessage(msg("email_required")),
  nameRule("first_name"),
  nameRule("last_name"),
  emailRule(),
  ...passwordRules,
  ...optionalRules,
  validatorMiddleware,
];

export const updateUserValidator = [
  idRule,
  nameRule("first_name").optional(),
  nameRule("last_name").optional(),
  emailRule().optional(),
  ...optionalRules,
  validatorMiddleware,
];

export const changeUserPasswordValidator = [
  idRule,
  ...passwordRules,
  validatorMiddleware,
];
export const getUserValidator = [idRule, validatorMiddleware];
export const deleteUserValidator = [idRule, validatorMiddleware];
