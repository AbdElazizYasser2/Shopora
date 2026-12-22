import { readFileSync } from "fs";
import { createInstance } from "i18next";
import * as i18nextMiddleware from "i18next-http-middleware";
import { resolve } from "path";

const i18next = createInstance();

const LANGUAGES = ["ar", "en"];

const NAMESPACES = [
  "common",
  "auth",
  "errors",
  "user",
  "validation",
  "wishlist",
  "address",
  "brand",
  "cart",
  "category",
  "product",
  "order",
  "payment",
  "notification",
  "shippingMethod",
  "coupon",
  "review",
  "setting",
  "recommendation",
];

const loadJSON = (lang: string, ns: string) => {
  const filePath = resolve(process.cwd(), `src/locales/${lang}/${ns}.json`);
  return JSON.parse(readFileSync(filePath, "utf-8"));
};

const resources = Object.fromEntries(
  LANGUAGES.map((lang) => [
    lang,
    Object.fromEntries(NAMESPACES.map((ns) => [ns, loadJSON(lang, ns)])),
  ]),
);

i18next.use(i18nextMiddleware.LanguageDetector).init({
  fallbackLng: "ar",
  supportedLngs: LANGUAGES,
  load: "languageOnly",
  ns: NAMESPACES,
  defaultNS: "common",
  resources,
  interpolation: { escapeValue: false },
  detection: {
    order: ["header"],
    lookupHeader: "accept-language",
  },
});

export default i18next;
