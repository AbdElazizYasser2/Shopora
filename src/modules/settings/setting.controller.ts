import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as SettingsService from "./setting.service.ts";

const userId = (req: Request) => req.user!._id.toString();

export const getUserSettings = async (req: Request, res: Response) => {
  const settings = await SettingsService.getUserSettings(userId(req));
  sendResponse(res, 200, req.t("setting:fetched"), settings);
};

export const updateUserSettings = async (req: Request, res: Response) => {
  const settings = await SettingsService.updateUserSettings(
    userId(req),
    req.body ?? {},
  );
  sendResponse(res, 200, req.t("setting:updated"), settings);
};

export const updateLanguage = async (req: Request, res: Response) => {
  const settings = await SettingsService.updateLanguage(
    userId(req),
    req.body.language,
  );
  sendResponse(res, 200, req.t("setting:language_updated"), settings);
};

export const updateCurrency = async (req: Request, res: Response) => {
  const settings = await SettingsService.updateCurrency(
    userId(req),
    req.body.currency,
  );
  sendResponse(res, 200, req.t("setting:currency_updated"), settings);
};

export const updateNotifications = async (req: Request, res: Response) => {
  const settings = await SettingsService.updateNotifications(
    userId(req),
    req.body ?? {},
  );
  sendResponse(res, 200, req.t("setting:notifications_updated"), settings);
};

export const resetSettings = async (req: Request, res: Response) => {
  const settings = await SettingsService.resetSettings(userId(req));
  sendResponse(res, 200, req.t("setting:reset"), settings);
};
