import { Router } from 'express';
import { CronController } from '$controllers/cron';

const router: Router = Router();
const controller = new CronController();

// NOTIFICATION_REVIEW [Medium|Security]: This cron endpoint is accessible to any authenticated
// user through the shared auth middleware. Internal/scheduled endpoints should be protected with
// a separate mechanism (e.g., API key, internal-network-only access, or a dedicated auth guard).
// Called by scheduler daily at 8:00 AM
// Generates AI-powered notification digests for all active users
router.post('/daily-digest', controller.generateDailyDigests.bind(controller));

export default router;
