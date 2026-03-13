import Fetch from '@/utils/fetch';
import type {
  GetNotificationsParams,
  GetNotificationsResponse,
  GetUnreadCountResponse,
  MarkAsReadResponse,
  MarkAllAsReadResponse,
} from './types';

const fetch = new Fetch({ path: '/api/notifications' });

export const getNotifications = async (params: GetNotificationsParams): Promise<GetNotificationsResponse> => {
  const response = await fetch.get<GetNotificationsResponse>('/', {
    params: { page: params.page, pageSize: params.pageSize },
  });
  return response.data;
};

export const getUnreadCount = async (): Promise<GetUnreadCountResponse> => {
  const response = await fetch.get<GetUnreadCountResponse>('/unread-count');
  return response.data;
};

export const markAsRead = async (id: string): Promise<MarkAsReadResponse> => {
  const response = await fetch.patch<MarkAsReadResponse>(`/${id}/read`);
  return response.data;
};

export const markAllAsRead = async (): Promise<MarkAllAsReadResponse> => {
  const response = await fetch.patch<MarkAllAsReadResponse>('/read');
  return response.data;
};
