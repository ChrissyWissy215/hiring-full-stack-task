import { prisma } from '$prisma/client';

// NOTIFICATION_REVIEW [Medium|Architecture]: This class is marked DEPRECATED but remains in active
// use by NotificationsController.getForUser(). The deprecation was never followed through — the
// class still serves live traffic with no replacement. When migrating to the service pattern,
// these queries should be absorbed into a proper NotificationService with DTO mapping, pagination,
// and ordering — not left as orphaned deprecated code.
// DEPRECATED 
export class NotificationQueries {
  // NOTIFICATION_REVIEW [Medium|Performance]: No pagination (limit/offset/cursor), no ordering.
  // As users accumulate notifications, this query returns unbounded results, growing linearly
  // and eventually degrading response times and memory usage. These issues should be addressed
  // as part of the DEPRECATED migration — the replacement service layer should include pagination
  // and ordering from the start.
  async getNotificationsForUser(userId: string) {
    // OLD PATTERN - No DTO mapping
    return prisma.notification.findMany({
      where: { userId },
    });
  }

  // NOTIFICATION_REVIEW [HIGH|Performance]: Classic N+1 query — fetches all notifications, then
  // issues a separate SELECT for each notification's user. For a user with 50 notifications,
  // this fires 51 queries. Use Prisma's `include: { user: true }` or a single JOIN instead.
  // This is in a DEPRECATED class, but the pattern is dangerous enough that it should be fixed
  // immediately or the method should be removed if unused — do not let it survive into a
  // replacement service.
  async getNotificationsWithDetailsForUser(userId: string) {
    const notifications = await prisma.notification.findMany({
      where: { userId },
    });
    for (const notification of notifications) {
      const user = await prisma.user.findUnique({
        where: { id: notification.userId },
      });
      (notification as any).user = user;
    }

    return notifications;
  }

  // NOTIFICATION_REVIEW [Medium|Bug]: Parameter `userIds` is typed as `string` (singular) but the
  // name and TODO imply it should accept `string[]`. Method body is also empty — callers will
  // receive `undefined`. Given the DEPRECATED status of this class, this stub should either be
  // implemented in the replacement service layer or removed entirely.
  async getUnreadCountForUsers(userIds: string) {
    // TODO: Return count of unread notifications for the given userIds as a map
  }
}
