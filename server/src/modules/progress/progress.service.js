import Progress from '../../models/Progress.js';

class ProgressService {
  /**
   * Get user's progress. Creates a new record if it doesn't exist.
   */
  async getMyProgress(userId) {
    let progress = await Progress.findOne({ user: userId });
    
    if (!progress) {
      progress = await Progress.create({ user: userId });
    }
    
    return progress;
  }

  /**
   * Log a completed study session
   */
  async logSession(userId, durationMinutes) {
    let progress = await Progress.findOne({ user: userId });
    
    if (!progress) {
      progress = new Progress({ user: userId });
    }

    const initialLevel = progress.level;
    const initialBadgesCount = progress.badges.length;

    // Execute the model's logic
    const earnedXp = progress.logStudySession(durationMinutes);
    await progress.save();

    return {
      progress,
      sessionSummary: {
        earnedXp,
        leveledUp: progress.level > initialLevel,
        newLevel: progress.level,
        newBadgesUnlocked: progress.badges.length - initialBadgesCount,
      }
    };
  }

  /**
   * Get leaderboard (Top 10 users by XP)
   */
  async getLeaderboard() {
    const leaderboard = await Progress.find()
      .populate('user', 'name avatar')
      .sort({ xp: -1 })
      .limit(10)
      .select('user xp level badges currentStreak')
      .lean();
      
    return leaderboard;
  }
}

export default new ProgressService();
