import matchingService from './matching.service.js';

class MatchingController {
  /**
   * GET /api/matches
   * Get AI-recommended study partner matches
   */
  async getMatches(req, res, next) {
    try {
      const { limit, minScore } = req.query;
      const result = await matchingService.getMatches(req.user._id, {
        limit: parseInt(limit) || 20,
        minScore: parseInt(minScore) || 10,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/matches/:userId
   * Get match score with a specific user
   */
  async getMatchWith(req, res, next) {
    try {
      const result = await matchingService.getMatchBetween(
        req.user._id,
        req.params.userId
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/matches/groups/suggestions
   * Get AI-suggested study group formations
   */
  async getSuggestedGroups(req, res, next) {
    try {
      const { groupSize, minGroupScore } = req.query;
      const result = await matchingService.suggestGroups(req.user._id, {
        groupSize: parseInt(groupSize) || 4,
        minGroupScore: parseInt(minGroupScore) || 30,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new MatchingController();
