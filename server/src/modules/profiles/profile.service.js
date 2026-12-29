import Profile from '../../models/Profile.js';

class ProfileService {
  /**
   * Get profile by user ID
   */
  async getByUserId(userId) {
    const profile = await Profile.findOne({ user: userId }).populate('user', 'name email avatar');
    return profile;
  }

  /**
   * Create or update profile
   */
  async upsert(userId, data) {
    const profile = await Profile.findOneAndUpdate(
      { user: userId },
      { ...data, user: userId },
      { new: true, upsert: true, runValidators: true }
    ).populate('user', 'name email avatar');

    return profile;
  }

  /**
   * Get all profiles with optional filters (for browsing)
   */
  async getAll({ page = 1, limit = 20, subject, skillLevel, category, college, excludeUserId }) {
    const filter = {};

    if (excludeUserId) {
      filter.user = { $ne: excludeUserId };
    }

    if (subject) {
      filter.subjects = { $in: Array.isArray(subject) ? subject : [subject] };
    }

    if (skillLevel) {
      filter.skillLevel = skillLevel;
    }

    if (category) {
      filter.category = category;
    }

    if (college) {
      filter.college = { $regex: college, $options: 'i' };
    }

    // Only show complete profiles
    filter.isProfileComplete = true;

    const skip = (page - 1) * limit;

    const [profiles, total] = await Promise.all([
      Profile.find(filter)
        .populate('user', 'name email avatar isOnline')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Profile.countDocuments(filter),
    ]);

    return {
      profiles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Delete profile
   */
  async delete(userId) {
    await Profile.findOneAndDelete({ user: userId });
  }
}

export default new ProfileService();
