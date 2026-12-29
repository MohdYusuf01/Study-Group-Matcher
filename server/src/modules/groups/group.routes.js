import { Router } from 'express';
import groupController from './group.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = Router();
router.use(protect);

router.post('/', groupController.create);
router.get('/', groupController.getAll);
router.get('/my', groupController.getMyGroups);
router.get('/:id', groupController.getById);
router.put('/:id', groupController.update);
router.post('/:id/join', groupController.join);
router.post('/:id/leave', groupController.leave);
router.delete('/:id/members/:memberId', groupController.removeMember);
router.delete('/:id', groupController.delete);

export default router;
