import { NotificationType } from "../../constants/notification.ts";
import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import { INotification } from "./notification.interface.ts";
import Notification from "./notification.model.ts";

export const getUserNotifications = async (
  userId: string,
  queryString: QueryString,
) => {
  const features = new ApiFeatures<INotification>(
    Notification.find({ user: userId }),
    queryString,
  ).filter(["is_read", "type"]);

  const total = await features.query.clone().countDocuments();
  const notifications = await features.sort().limitFields().paginate(total)
    .query;

  return {
    results: notifications.length,
    pagination: features.paginationResult,
    data: notifications,
  };
};

export const getUnreadCount = async (userId: string) => {
  const count = await Notification.countDocuments({
    user: userId,
    is_read: false,
  });
  return { unread_count: count };
};

export const createNotification = async ({
  userId,
  ...data
}: {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  data?: Record<string, unknown>;
}) => Notification.create({ user: userId, ...data });

export const markAsRead = async (id: string, userId: string) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: userId },
    { is_read: true },
    { new: true },
  );
  if (!notification) throw new ApiError("notification:not_found", 404, { id });
  return notification;
};

export const markAllAsRead = async (userId: string) => {
  await Notification.updateMany(
    { user: userId, is_read: false },
    { is_read: true },
  );
};

export const deleteNotification = async (id: string, userId: string) => {
  const notification = await Notification.findOneAndDelete({
    _id: id,
    user: userId,
  });
  if (!notification) throw new ApiError("notification:not_found", 404, { id });
};

export const deleteAllNotifications = async (userId: string) => {
  await Notification.deleteMany({ user: userId });
};
