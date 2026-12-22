import { Router } from "express";
import { protect } from "../../middlewares/auth.middleware.ts";
import {
  getUserSettings,
  resetSettings,
  updateCurrency,
  updateLanguage,
  updateNotifications,
  updateUserSettings,
} from "./setting.controller.ts";
import {
  updateCurrencyValidator,
  updateLanguageValidator,
  updateNotificationsValidator,
  updateSettingsValidator,
} from "./setting.validation.ts";

const router = Router();

router.use(protect);

router
  .route("/")
  .get(getUserSettings)
  .put(updateSettingsValidator, updateUserSettings);

router.put("/language", updateLanguageValidator, updateLanguage);
router.put("/currency", updateCurrencyValidator, updateCurrency);
router.put("/notifications", updateNotificationsValidator, updateNotifications);
router.post("/reset", resetSettings);

export default router;
