import { Router } from 'express';
import aiController from './ai.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(protect);

router.post('/study-plan', aiController.generateStudyPlan);
router.post('/doubt-solver', aiController.solveDoubt);

export default router;
