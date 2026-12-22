import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse.ts";
import * as NotificationService from "./notification.service.ts";

const userId = (req: Request) => req.user!._id.toString();

export const getUserNotifications = async (req: Request, res: Response) => {
  const result = await NotificationService.getUserNotifications(
    userId(req),
    req.query,
  );
  sendResponse(res, 200, req.t("notification:fetched"), result);
};

export const getUnreadCount = async (req: Request, res: Response) => {
  const result = await NotificationService.getUnreadCount(userId(req));
  sendResponse(res, 200, req.t("notification:unread_count_fetched"), result);
};

export const markAsRead = async (req: Request, res: Response) => {
  const notification = await NotificationService.markAsRead(
    req.params.id as string,
    userId(req),
  );
  sendResponse(res, 200, req.t("notification:marked_as_read"), notification);
};

export const markAllAsRead = async (req: Request, res: Response) => {
  await NotificationService.markAllAsRead(userId(req));
  sendResponse(res, 200, req.t("notification:all_marked_as_read"));
};

export const deleteNotification = async (req: Request, res: Response) => {
  await NotificationService.deleteNotification(
    req.params.id as string,
    userId(req),
  );
  sendResponse(res, 200, req.t("notification:deleted"));
};

export const deleteAllNotifications = async (req: Request, res: Response) => {
  await NotificationService.deleteAllNotifications(userId(req));
  sendResponse(res, 200, req.t("notification:all_deleted"));
};
