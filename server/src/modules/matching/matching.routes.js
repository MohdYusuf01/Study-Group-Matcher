import { Router } from 'express';
import matchingController from './matching.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = Router();

// All routes require authentication
router.use(protect);

// Get match recommendations
router.get('/', matchingController.getMatches);

// Get suggested study groups
router.get('/groups/suggestions', matchingController.getSuggestedGroups);

// Get match with specific user
router.get('/:userId', matchingController.getMatchWith);

export default router;
