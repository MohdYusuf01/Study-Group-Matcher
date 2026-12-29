import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },
    earnedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    totalStudyHours: {
      type: Number,
      default: 0,
    },
    currentStreak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    lastStudyDate: {
      type: Date,
      default: null,
    },
    xp: {
      type: Number,
      default: 0,
    },
    level: {
      type: Number,
      default: 1,
    },
    badges: {
      type: [badgeSchema],
      default: [],
    },
    weeklyStats: {
      // Store minutes studied per day for the current week (0 = Sunday, 6 = Saturday)
      0: { type: Number, default: 0 },
      1: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      5: { type: Number, default: 0 },
      6: { type: Number, default: 0 },
      weekStart: { type: Date, default: null }, // Track when this week started to reset it
    },
  },
  {
    timestamps: true,
  }
);

// Method to add study time and calculate streak/XP
progressSchema.methods.logStudySession = function (durationMinutes) {
  const now = new Date();
  
  // 1. Update Total Time & XP
  this.totalStudyHours += durationMinutes / 60;
  
  // Base XP: 10 XP per 10 minutes studied
  const earnedXp = Math.floor(durationMinutes / 10) * 10;
  this.xp += earnedXp;

  // Level up logic (every 500 XP = 1 Level)
  this.level = Math.floor(this.xp / 500) + 1;

  // 2. Weekly Stats Tracking
  const today = now.getDay(); // 0-6
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - today);
  weekStart.setHours(0, 0, 0, 0);

  if (!this.weeklyStats.weekStart || this.weeklyStats.weekStart.getTime() !== weekStart.getTime()) {
    // New week started, reset weekly stats
    for (let i = 0; i <= 6; i++) {
      this.weeklyStats[i] = 0;
    }
    this.weeklyStats.weekStart = weekStart;
  }
  
  this.weeklyStats[today] += durationMinutes;

  // 3. Streak Logic
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  let yesterdayStart = new Date(now);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  yesterdayStart.setHours(0, 0, 0, 0);

  if (!this.lastStudyDate) {
    this.currentStreak = 1;
  } else {
    const lastStudyStart = new Date(this.lastStudyDate);
    lastStudyStart.setHours(0, 0, 0, 0);

    if (lastStudyStart.getTime() === yesterdayStart.getTime()) {
      // Studied yesterday, increment streak
      this.currentStreak += 1;
    } else if (lastStudyStart.getTime() !== todayStart.getTime()) {
      // Streak broken (didn't study yesterday or today)
      this.currentStreak = 1;
    }
    // If studied today already, streak remains the same
  }

  if (this.currentStreak > this.longestStreak) {
    this.longestStreak = this.currentStreak;
  }

  this.lastStudyDate = now;

  // 4. Badges Evaluation
  this._evaluateBadges();
  
  return earnedXp;
};

// Internal method to check and award badges
progressSchema.methods._evaluateBadges = function () {
  const awardBadge = (id, name, description, icon) => {
    if (!this.badges.some((b) => b.id === id)) {
      this.badges.push({ id, name, description, icon });
    }
  };

  // Streak Badges
  if (this.currentStreak >= 3) awardBadge('streak_3', '3-Day Streak', 'Studied for 3 consecutive days', '🔥');
  if (this.currentStreak >= 7) awardBadge('streak_7', 'Week Warrior', 'Studied for 7 consecutive days', '⚔️');
  if (this.currentStreak >= 30) awardBadge('streak_30', 'Monthly Master', 'Studied for 30 consecutive days', '👑');

  // Time Badges
  if (this.totalStudyHours >= 10) awardBadge('hours_10', 'Getting Started', 'Reached 10 hours of study time', '🌱');
  if (this.totalStudyHours >= 50) awardBadge('hours_50', 'Dedicated Scholar', 'Reached 50 hours of study time', '📚');
  if (this.totalStudyHours >= 100) awardBadge('hours_100', 'Century Club', 'Reached 100 hours of study time', '💯');
};

const Progress = mongoose.model('Progress', progressSchema);

export default Progress;
