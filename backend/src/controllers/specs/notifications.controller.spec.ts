import { NotificationsController } from '$controllers/notifications';
import type { Request, Response, NextFunction } from 'express';

const mockGetForUser = jest.fn();

jest.mock('$services/notification.service', () => ({
  NotificationService: jest.fn().mockImplementation(() => ({
    getForUser: mockGetForUser,
    markAsRead: jest.fn(),
    markAllAsRead: jest.fn(),
  })),
}));

jest.mock('$prisma/client', () => ({
  prisma: {},
}));

jest.mock('$queries/notification.queries', () => ({
  NotificationQueries: jest.fn().mockImplementation(() => ({})),
}));

function buildReq(query: Record<string, string> = {}): Partial<Request> {
  return {
    query,
    user: { id: 'user-1' } as any,
  };
}

function buildRes(): Partial<Response> {
  const res: Partial<Response> = {};
  res.json = jest.fn().mockReturnValue(res);
  res.status = jest.fn().mockReturnValue(res);
  return res;
}

describe('NotificationsController', () => {
  let controller: NotificationsController;
  const next: NextFunction = jest.fn();

  beforeEach(() => {
    controller = new NotificationsController();
    jest.clearAllMocks();
  });

  describe('getForUser query param parsing', () => {
    it('should default to page 1 and pageSize 20 when no params are provided', async () => {
      mockGetForUser.mockResolvedValue({ notifications: [], total: 0, page: 1, pageSize: 20 });

      await controller.getForUser(buildReq() as Request, buildRes() as Response, next);

      expect(mockGetForUser).toHaveBeenCalledWith({
        userId: 'user-1',
        page: 1,
        pageSize: 20,
      });
    });

    it('should pass through valid page and pageSize values', async () => {
      mockGetForUser.mockResolvedValue({ notifications: [], total: 0, page: 3, pageSize: 50 });

      await controller.getForUser(
        buildReq({ page: '3', pageSize: '50' }) as Request,
        buildRes() as Response,
        next,
      );

      expect(mockGetForUser).toHaveBeenCalledWith({
        userId: 'user-1',
        page: 3,
        pageSize: 50,
      });
    });

    it('should clamp page to minimum of 1', async () => {
      mockGetForUser.mockResolvedValue({ notifications: [], total: 0, page: 1, pageSize: 20 });

      await controller.getForUser(
        buildReq({ page: '0' }) as Request,
        buildRes() as Response,
        next,
      );

      expect(mockGetForUser).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1 }),
      );
    });

    it('should clamp pageSize to maximum of 100', async () => {
      mockGetForUser.mockResolvedValue({ notifications: [], total: 0, page: 1, pageSize: 100 });

      await controller.getForUser(
        buildReq({ pageSize: '999' }) as Request,
        buildRes() as Response,
        next,
      );

      expect(mockGetForUser).toHaveBeenCalledWith(
        expect.objectContaining({ pageSize: 100 }),
      );
    });

    it('should clamp pageSize to minimum of 1', async () => {
      mockGetForUser.mockResolvedValue({ notifications: [], total: 0, page: 1, pageSize: 1 });

      await controller.getForUser(
        buildReq({ pageSize: '-5' }) as Request,
        buildRes() as Response,
        next,
      );

      expect(mockGetForUser).toHaveBeenCalledWith(
        expect.objectContaining({ pageSize: 1 }),
      );
    });

    it('should fall back to defaults for non-numeric strings', async () => {
      mockGetForUser.mockResolvedValue({ notifications: [], total: 0, page: 1, pageSize: 20 });

      await controller.getForUser(
        buildReq({ page: 'abc', pageSize: 'xyz' }) as Request,
        buildRes() as Response,
        next,
      );

      expect(mockGetForUser).toHaveBeenCalledWith({
        userId: 'user-1',
        page: 1,
        pageSize: 20,
      });
    });
  });
});
