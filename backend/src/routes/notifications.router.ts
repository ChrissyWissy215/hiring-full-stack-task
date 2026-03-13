import { Router } from 'express';
import { NotificationsController } from '$controllers/notifications';

const router: Router = Router();
const controller = new NotificationsController();

router.get('/', controller.getForUser.bind(controller));
router.get('/unread-count', controller.getUnreadCount.bind(controller));
router.post('/', controller.create.bind(controller));
router.patch('/read', controller.markAllAsRead.bind(controller));
router.patch('/:id/read', controller.markAsRead.bind(controller));

export default router;
