import { Router } from 'express';
import { protect } from '../../middleware/auth.middleware.js';
import messageService from './message.service.js';

const router = Router();
router.use(protect);

// Get group messages
router.get('/group/:groupId', async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await messageService.getGroupMessages(req.params.groupId, {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 50,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) { next(error); }
});

// Get DM messages
router.get('/dm/:userId', async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await messageService.getDMMessages(req.user._id, req.params.userId, {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 50,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) { next(error); }
});

// Mark messages as read
router.post('/read', async (req, res, next) => {
  try {
    const { messageIds } = req.body;
    await messageService.markAsRead(messageIds, req.user._id);
    res.status(200).json({ success: true, message: 'Messages marked as read' });
  } catch (error) { next(error); }
});

export default router;
