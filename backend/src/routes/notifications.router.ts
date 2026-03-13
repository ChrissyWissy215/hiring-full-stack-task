import { Router } from 'express';
import { NotificationsController } from '$controllers/notifications';

const router: Router = Router();
const controller = new NotificationsController();

// NOTIFICATION_REVIEW [HIGH|Bug]: Controller methods are passed as bare references without
// `.bind(controller)`. When Express invokes them, `this` will be undefined (strict mode).
// `getForUser` accesses `this.notificationQueries` and WILL throw a TypeError at runtime.
// Compare with users.router.ts which correctly uses `.bind(controller)`.
router.get('/', controller.getForUser);
router.get('/unread-count', controller.getUnreadCount);
router.post('/', controller.create);

export default router;
