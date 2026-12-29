import profileService from './profile.service.js';

class ProfileController {
  /**
   * GET /api/profiles/me
   */
  async getMyProfile(req, res, next) {
    try {
      const profile = await profileService.getByUserId(req.user._id);
      res.status(200).json({
        success: true,
        data: { profile },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/profiles/me
   */
  async updateMyProfile(req, res, next) {
    try {
      const profile = await profileService.upsert(req.user._id, req.body);
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: { profile },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/profiles
   */
  async getAllProfiles(req, res, next) {
    try {
      const { page, limit, subject, skillLevel, category, college } = req.query;
      const result = await profileService.getAll({
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
        subject,
        skillLevel,
        category,
        college,
        excludeUserId: req.user._id,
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
   * GET /api/profiles/:userId
   */
  async getProfileByUserId(req, res, next) {
    try {
      const profile = await profileService.getByUserId(req.params.userId);
      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found',
        });
      }
      res.status(200).json({
        success: true,
        data: { profile },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ProfileController();
