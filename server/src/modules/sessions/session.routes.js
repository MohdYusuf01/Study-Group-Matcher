import { Router } from 'express';
import sessionController from './session.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(protect);

router.post('/', sessionController.create);
router.get('/upcoming', sessionController.getMyUpcoming);
router.get('/group/:groupId', sessionController.getGroupSessions);
router.post('/:id/join', sessionController.join);
router.patch('/:id/status', sessionController.updateStatus);

export default router;
