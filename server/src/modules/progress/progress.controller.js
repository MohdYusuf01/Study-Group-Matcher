import progressService from './progress.service.js';

class ProgressController {
  async getMyProgress(req, res, next) {
    try {
      const progress = await progressService.getMyProgress(req.user._id);
      res.status(200).json({ success: true, data: { progress } });
    } catch (error) { next(error); }
  }

  async logSession(req, res, next) {
    try {
      const { durationMinutes } = req.body;
      if (!durationMinutes || durationMinutes <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid duration' });
      }

      const result = await progressService.logSession(req.user._id, parseInt(durationMinutes));
      res.status(200).json({ success: true, message: 'Session logged', data: result });
    } catch (error) { next(error); }
  }

  async getLeaderboard(req, res, next) {
    try {
      const leaderboard = await progressService.getLeaderboard();
      res.status(200).json({ success: true, data: { leaderboard } });
    } catch (error) { next(error); }
  }
}

export default new ProgressController();
