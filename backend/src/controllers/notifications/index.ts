import { Request, Response, NextFunction } from 'express';
import { prisma } from '$prisma/client';
import { NotificationQueries } from '$queries/notification.queries';

// NOTIFICATION_REVIEW [Medium|Architecture]: This class is marked DEPRECATED but is still actively
// wired into routes and serving production traffic. The deprecation note acknowledges the direct
// Prisma usage should be replaced with services, yet no migration has occurred. Either complete
// the migration to the service pattern (as done in UsersController) or remove the class and
// consolidate into a NotificationService-backed controller. Leaving deprecated code in the active
// request path accumulates tech debt and confuses contributors about which pattern to follow.
// DEPRECATED - use services in controllers instead of
// direct/inline code executions of e.g. prisma calls
export class NotificationsController {
  private notificationQueries: NotificationQueries;

  constructor() {
    this.notificationQueries = new NotificationQueries();
  }

  // NOTIFICATION_REVIEW [HIGH|Security]: No input validation on `req.body.message` or `req.body.type`.
  // Missing/malformed fields will propagate to the database unchecked. Should use Zod schema
  // validation (consistent with UserService) to enforce required fields, types, and length limits.
  /**
   * POST /api/notifications
   */
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // NOTIFICATION_REVIEW [Medium|Architecture]: Direct Prisma access in controller bypasses the
      // service layer — this is the exact anti-pattern the DEPRECATED notice on this class warns
      // about. Use NotificationService.send() instead to complete the migration.
      const notification = await prisma.notification.create({
        data: {
          userId: req.user!.id,
          message: req.body.message,
          type: req.body.type,
        },
      });

      res.json(notification);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/notifications
   * Get all notifications for authenticated user
   */
  async getForUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const notifications = await this.notificationQueries.getNotificationsForUser(req.user!.id);
      res.json(notifications);
    } catch (error) {
      next(error);
    }
  }

  // NOTIFICATION_REVIEW [Medium|Architecture]: Another direct Prisma call in this DEPRECATED
  // controller. Should be extracted to a service method as part of the migration the deprecation
  // notice calls for.
  /**
   * GET /api/notifications/unread-count
   * Get unread notification count for authenticated user
   */
  async getUnreadCount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const count = await prisma.notification.count({
        where: {
          userId: req.user!.id,
          readAt: null,
        },
      });
      res.json({ count });
    } catch (error) {
      next(error);
    }
  }
}
