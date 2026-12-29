import { Router } from 'express';
import adminController from './admin.controller.js';
import { protect, authorize } from '../../middleware/auth.middleware.js';

const router = Router();

// Apply middleware to all routes in this router
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);

export default router;
