import { body, Meta } from "express-validator";
import { CURRENCY_TYPES, LANGUAGE_TYPES } from "../../constants/setting.ts";
import validatorMiddleware from "../../middlewares/validation.middleware.ts";

const msg =
  (key: string) =>
  (_: unknown, { req }: Meta) =>
    (req as any).t(`setting:${key}`);

const NOTIFICATION_KEYS = [
  "email",
  "sms",
  "push",
  "order_updates",
  "promotions",
];

const languageRule = () =>
  body("language")
    .isIn(Object.values(LANGUAGE_TYPES))
    .withMessage(msg("language_invalid"));

const currencyRule = () =>
  body("currency")
    .isIn(Object.values(CURRENCY_TYPES))
    .withMessage(msg("currency_invalid"));

const booleanRule = (field: string) =>
  body(field).optional().isBoolean().withMessage(msg("value_invalid"));

export const updateSettingsValidator = [
  languageRule().optional(),
  currencyRule().optional(),
  body("timezone").optional().isString().withMessage(msg("timezone_invalid")),
  ...NOTIFICATION_KEYS.map((key) => booleanRule(`notifications.${key}`)),
  booleanRule("privacy.show_profile"),
  booleanRule("privacy.show_orders"),
  validatorMiddleware,
];

export const updateLanguageValidator = [
  body("language").notEmpty().withMessage(msg("language_required")),
  languageRule(),
  validatorMiddleware,
];

export const updateCurrencyValidator = [
  body("currency").notEmpty().withMessage(msg("currency_required")),
  currencyRule(),
  validatorMiddleware,
];

export const updateNotificationsValidator = [
  ...NOTIFICATION_KEYS.map(booleanRule),
  validatorMiddleware,
];
