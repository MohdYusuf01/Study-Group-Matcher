import { Router } from 'express';
import progressController from './progress.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(protect);

router.get('/me', progressController.getMyProgress);
router.post('/log', progressController.logSession);
router.get('/leaderboard', progressController.getLeaderboard);

export default router;
