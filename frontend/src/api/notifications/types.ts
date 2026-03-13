export type Notification = {
  id: string;
  userId: string;
  message: string;
  type: string;
  readAt: string | null;
  createdAt: string;
};

export type CreateNotificationParams = {
  userId: string;
  message: string;
  type: string;
};

export type GetNotificationsParams = {
  page: number;
  pageSize: number;
};

export type GetNotificationsResponse = {
  notifications: Notification[];
  total: number;
  page: number;
  pageSize: number;
};

export type GetUnreadCountParams = {
  userId: string;
};

export type GetUnreadCountResponse = {
  count: number;
};

export type MarkAsReadResponse = Notification;

export type MarkAllAsReadResponse = {
  updatedCount: number;
};