import { Router } from 'express';
import { UsersController } from '$controllers/users';

const router: Router = Router();
const controller = new UsersController();

// NOTIFICATION_REVIEW [HIGH|Security]: No authorization layer — any authenticated user can CRUD
// any other user. There is no ownership check or role-based access control. At minimum, restrict
// update/delete to the authenticated user's own record, or introduce an admin role.
router.get('/:id', controller.getById.bind(controller));
router.get('/', controller.getAll.bind(controller));

router.post('/', controller.create.bind(controller));
router.patch('/:id', controller.update.bind(controller));
router.delete('/:id', controller.delete.bind(controller));

export default router;
