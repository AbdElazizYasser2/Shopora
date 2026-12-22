import UserSettings from "./setting.model.ts";

const NOTIFICATION_KEYS = [
  "email",
  "sms",
  "push",
  "order_updates",
  "promotions",
];

const ALLOWED = [
  "language",
  "currency",
  "timezone",
  ...NOTIFICATION_KEYS.map((key) => `notifications.${key}`),
  "privacy.show_profile",
  "privacy.show_orders",
];

const getPath = (data: any, path: string) =>
  path.split(".").reduce((value, key) => value?.[key], data);

const saveSettings = (userId: string, data: Record<string, unknown>) => {
  const changes = Object.fromEntries(
    ALLOWED.filter((path) => getPath(data, path) !== undefined).map((path) => [
      path,
      getPath(data, path),
    ]),
  );

  return UserSettings.findOneAndUpdate(
    { user: userId },
    { $set: changes },
    { new: true, upsert: true, runValidators: true },
  );
};

export const getUserSettings = (userId: string) => saveSettings(userId, {});

export const updateUserSettings = (
  userId: string,
  data: Record<string, unknown>,
) => saveSettings(userId, data);

export const updateLanguage = (userId: string, language: string) =>
  saveSettings(userId, { language });

export const updateCurrency = (userId: string, currency: string) =>
  saveSettings(userId, { currency });

export const updateNotifications = (
  userId: string,
  notifications: Record<string, unknown>,
) => saveSettings(userId, { notifications });

export const resetSettings = async (userId: string) => {
  await UserSettings.deleteOne({ user: userId });
  return UserSettings.create({ user: userId });
};
