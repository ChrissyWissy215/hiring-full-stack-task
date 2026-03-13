import { NotificationService } from '$services/notification.service';
import { NotFoundError, ForbiddenError } from '$utils/errors';
import { prisma } from '$prisma/client';

jest.mock('$prisma/client', () => ({
  prisma: {
    notification: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

const mockPrisma = jest.mocked(prisma);

const mockNotification = {
  id: 'notif-1',
  userId: 'user-1',
  message: 'Test notification',
  type: 'reminder',
  readAt: null,
  createdAt: new Date('2026-01-01'),
};

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    service = new NotificationService();
    jest.clearAllMocks();
  });

  describe('markAsRead', () => {
    it('should set readAt and return the updated notification', async () => {
      const updated = { ...mockNotification, readAt: new Date() };
      mockPrisma.notification.findUnique.mockResolvedValue(mockNotification);
      mockPrisma.notification.update.mockResolvedValue(updated);

      const result = await service.markAsRead('notif-1', 'user-1');

      expect(mockPrisma.notification.findUnique).toHaveBeenCalledWith({
        where: { id: 'notif-1' },
      });
      expect(mockPrisma.notification.update).toHaveBeenCalledWith({
        where: { id: 'notif-1' },
        data: { readAt: expect.any(Date) },
      });
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundError when notification does not exist', async () => {
      mockPrisma.notification.findUnique.mockResolvedValue(null);

      await expect(service.markAsRead('nonexistent', 'user-1'))
        .rejects.toThrow(NotFoundError);

      expect(mockPrisma.notification.update).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenError when notification belongs to a different user', async () => {
      mockPrisma.notification.findUnique.mockResolvedValue(mockNotification);

      await expect(service.markAsRead('notif-1', 'other-user'))
        .rejects.toThrow(ForbiddenError);

      expect(mockPrisma.notification.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundError with descriptive message', async () => {
      mockPrisma.notification.findUnique.mockResolvedValue(null);

      await expect(service.markAsRead('notif-1', 'user-1'))
        .rejects.toThrow('Notification not found');
    });
  });

  describe('markAllAsRead', () => {
    it('should update all unread notifications for the user', async () => {
      mockPrisma.notification.updateMany.mockResolvedValue({ count: 5 });

      const result = await service.markAllAsRead('user-1');

      expect(mockPrisma.notification.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', readAt: null },
        data: { readAt: expect.any(Date) },
      });
      expect(result).toEqual({ count: 5 });
    });

    it('should return count of 0 when no unread notifications exist', async () => {
      mockPrisma.notification.updateMany.mockResolvedValue({ count: 0 });

      const result = await service.markAllAsRead('user-1');

      expect(result).toEqual({ count: 0 });
    });
  });

  describe('getForUser', () => {
    it('should return paginated notifications with total count', async () => {
      const notifications = [mockNotification];
      mockPrisma.notification.findMany.mockResolvedValue(notifications);
      mockPrisma.notification.count.mockResolvedValue(42);

      const result = await service.getForUser({ userId: 'user-1', page: 1, pageSize: 20 });

      expect(result).toEqual({
        notifications,
        total: 42,
        page: 1,
        pageSize: 20,
      });
    });

    it('should calculate correct skip value for page 3 with pageSize 10', async () => {
      mockPrisma.notification.findMany.mockResolvedValue([]);
      mockPrisma.notification.count.mockResolvedValue(0);

      await service.getForUser({ userId: 'user-1', page: 3, pageSize: 10 });

      expect(mockPrisma.notification.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { createdAt: 'desc' },
        skip: 20,
        take: 10,
      });
    });

    it('should order by createdAt descending', async () => {
      mockPrisma.notification.findMany.mockResolvedValue([]);
      mockPrisma.notification.count.mockResolvedValue(0);

      await service.getForUser({ userId: 'user-1', page: 1, pageSize: 20 });

      expect(mockPrisma.notification.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy: { createdAt: 'desc' } }),
      );
    });
  });
});
