import { Router } from 'express';
import profileController from './profile.controller.js';
import { updateProfileValidation } from './profile.validators.js';
import validate from '../../middleware/validate.middleware.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication
router.use(protect);

// Own profile
router.get('/me', profileController.getMyProfile);
router.put('/me', updateProfileValidation, validate, profileController.updateMyProfile);

// Browse profiles
router.get('/', profileController.getAllProfiles);

// Get specific user's profile
router.get('/:userId', profileController.getProfileByUserId);

export default router;
