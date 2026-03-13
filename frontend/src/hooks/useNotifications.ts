import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as API from '@/api';

const notificationKeys = {
  root: ['notifications'] as const,
  list: (page: number, pageSize: number) => [...notificationKeys.root, 'list', page, pageSize] as const,
  unreadCount: () => [...notificationKeys.root, 'unread'] as const,
};

export const useNotifications = (page: number, pageSize: number) => {
  return useQuery({
    queryKey: notificationKeys.list(page, pageSize),
    queryFn: () => API.notifications.getNotifications({ page, pageSize }),
  });
};

export const useUnreadCount = () => {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: API.notifications.getUnreadCount,
  });
};

export const useMarkAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => API.notifications.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.root });
    },
  });
};

export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => API.notifications.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.root });
    },
  });
};
