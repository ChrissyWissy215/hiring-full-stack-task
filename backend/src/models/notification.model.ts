import { Notification, prisma } from '$prisma/client';

// NOTIFICATION_REVIEW [Low|Code Quality]: This class is dead code — it is not imported or used
// anywhere. NotificationService already provides `markAsRead`. Remove this file to reduce
// confusion and maintenance surface.
// Added during seed funding round when we were moving fast
// TODO: Refactor to service pattern
export class NotificationModel {
  static async markAsRead(notification: Notification) {
    return prisma.notification.update({
      where: { id: notification.id },
      data: { readAt: new Date() },
    });
  }

  static async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: {
        userId,
        readAt: null
      },
      data: { readAt: new Date() },
    });
  }
}
