import Profile from '../../models/Profile.js';

/**
 * AI Matching Engine
 *
 * Calculates compatibility scores between students using a weighted
 * multi-parameter scoring algorithm.
 *
 * Weights (from PRD):
 *   Common Subjects:  40%
 *   Skill Level:      20%
 *   Availability:     20%
 *   Study Goal:       10%
 *   College/Branch:   10%
 */

// ─── Weight Constants ──────────────────────────────────────────
const WEIGHTS = {
  subjects: 0.40,
  skillLevel: 0.20,
  availability: 0.20,
  studyGoals: 0.10,
  collegeBranch: 0.10,
};

// ─── Scoring Functions ─────────────────────────────────────────

/**
 * Jaccard similarity: |A ∩ B| / |A ∪ B|
 */
function jaccardSimilarity(arrA, arrB) {
  if (!arrA?.length || !arrB?.length) return 0;

  const setA = new Set(arrA.map((s) => s.toLowerCase().trim()));
  const setB = new Set(arrB.map((s) => s.toLowerCase().trim()));

  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);

  return union.size === 0 ? 0 : intersection.size / union.size;
}

/**
 * Skill level proximity scoring
 * Same level = 1.0, one apart = 0.5, two apart = 0.2
 */
function skillLevelScore(levelA, levelB) {
  const levels = { beginner: 0, intermediate: 1, advanced: 2 };
  const a = levels[levelA] ?? 0;
  const b = levels[levelB] ?? 0;
  const diff = Math.abs(a - b);

  if (diff === 0) return 1.0;
  if (diff === 1) return 0.5;
  return 0.2;
}

/**
 * Availability overlap — checks how many time slots overlap
 * Converts times to minutes for comparison
 */
function availabilityScore(availA, availB) {
  if (!availA?.length || !availB?.length) return 0;

  const timeToMinutes = (time) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  let overlapSlots = 0;
  let totalSlots = Math.max(availA.length, availB.length);

  for (const slotA of availA) {
    for (const slotB of availB) {
      if (slotA.day !== slotB.day) continue;

      const aStart = timeToMinutes(slotA.startTime);
      const aEnd = timeToMinutes(slotA.endTime);
      const bStart = timeToMinutes(slotB.startTime);
      const bEnd = timeToMinutes(slotB.endTime);

      // Check overlap
      const overlapStart = Math.max(aStart, bStart);
      const overlapEnd = Math.min(aEnd, bEnd);

      if (overlapEnd > overlapStart) {
        // At least 30 minutes of overlap counts
        const overlapMinutes = overlapEnd - overlapStart;
        if (overlapMinutes >= 30) {
          overlapSlots++;
        }
      }
    }
  }

  return totalSlots === 0 ? 0 : Math.min(overlapSlots / totalSlots, 1.0);
}

/**
 * Study goals overlap — Jaccard on goals
 */
function studyGoalScore(goalsA, goalsB) {
  return jaccardSimilarity(goalsA, goalsB);
}

/**
 * College/Branch bonus — exact match gives full score
 */
function collegeBranchScore(profileA, profileB) {
  let score = 0;

  if (
    profileA.college &&
    profileB.college &&
    profileA.college.toLowerCase().trim() === profileB.college.toLowerCase().trim()
  ) {
    score += 0.6;
  }

  if (
    profileA.branch &&
    profileB.branch &&
    profileA.branch.toLowerCase().trim() === profileB.branch.toLowerCase().trim()
  ) {
    score += 0.4;
  }

  return score;
}

// ─── Main Matching Function ────────────────────────────────────

/**
 * Calculate match score between two profiles
 * Returns a score between 0 and 100
 */
function calculateMatchScore(profileA, profileB) {
  const scores = {
    subjects: jaccardSimilarity(profileA.subjects, profileB.subjects),
    skillLevel: skillLevelScore(profileA.skillLevel, profileB.skillLevel),
    availability: availabilityScore(profileA.availability, profileB.availability),
    studyGoals: studyGoalScore(profileA.studyGoals, profileB.studyGoals),
    collegeBranch: collegeBranchScore(profileA, profileB),
  };

  // Weighted total
  const totalScore =
    scores.subjects * WEIGHTS.subjects +
    scores.skillLevel * WEIGHTS.skillLevel +
    scores.availability * WEIGHTS.availability +
    scores.studyGoals * WEIGHTS.studyGoals +
    scores.collegeBranch * WEIGHTS.collegeBranch;

  return {
    overall: Math.round(totalScore * 100),
    breakdown: {
      subjects: Math.round(scores.subjects * 100),
      skillLevel: Math.round(scores.skillLevel * 100),
      availability: Math.round(scores.availability * 100),
      studyGoals: Math.round(scores.studyGoals * 100),
      collegeBranch: Math.round(scores.collegeBranch * 100),
    },
  };
}

// ─── Matching Service ──────────────────────────────────────────

class MatchingService {
  /**
   * Get recommended matches for a user
   */
  async getMatches(userId, { limit = 20, minScore = 10 } = {}) {
    // Get the user's profile
    const userProfile = await Profile.findOne({ user: userId });
    if (!userProfile) {
      const error = new Error('Please complete your profile first to get matches');
      error.statusCode = 400;
      throw error;
    }

    if (!userProfile.isProfileComplete) {
      const error = new Error('Please complete your profile to get match recommendations');
      error.statusCode = 400;
      throw error;
    }

    // Get all other complete profiles
    const candidates = await Profile.find({
      user: { $ne: userId },
      isProfileComplete: true,
    }).populate('user', 'name email avatar isOnline');

    // Score each candidate
    const scoredMatches = candidates
      .map((candidate) => {
        const score = calculateMatchScore(userProfile, candidate);
        return {
          profile: candidate,
          user: candidate.user,
          matchScore: score.overall,
          breakdown: score.breakdown,
        };
      })
      .filter((match) => match.matchScore >= minScore)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);

    return {
      matches: scoredMatches,
      totalCandidates: candidates.length,
      userProfile,
    };
  }

  /**
   * Get match score between two specific users
   */
  async getMatchBetween(userIdA, userIdB) {
    const [profileA, profileB] = await Promise.all([
      Profile.findOne({ user: userIdA }).populate('user', 'name email avatar'),
      Profile.findOne({ user: userIdB }).populate('user', 'name email avatar'),
    ]);

    if (!profileA || !profileB) {
      const error = new Error('One or both profiles not found');
      error.statusCode = 404;
      throw error;
    }

    const score = calculateMatchScore(profileA, profileB);

    return {
      profileA,
      profileB,
      matchScore: score.overall,
      breakdown: score.breakdown,
    };
  }

  /**
   * Suggest study groups based on matching clusters
   * Groups students with high mutual compatibility
   */
  async suggestGroups(userId, { groupSize = 4, minGroupScore = 30 } = {}) {
    const { matches } = await this.getMatches(userId, { limit: 50, minScore: 20 });

    if (matches.length < 2) {
      return { suggestedGroups: [] };
    }

    // Simple greedy clustering: pick top matches and form groups
    const suggestedGroups = [];
    const used = new Set();

    for (const match of matches) {
      if (used.has(match.user._id.toString())) continue;

      const group = {
        members: [match],
        avgScore: match.matchScore,
        subject: this._findCommonSubject(match.profile.subjects, []),
      };

      // Find additional members compatible with this pair
      for (const other of matches) {
        if (
          other.user._id.toString() === match.user._id.toString() ||
          used.has(other.user._id.toString())
        ) {
          continue;
        }

        if (group.members.length >= groupSize - 1) break;

        // Check mutual compatibility with existing group members
        const avgWithGroup =
          group.members.reduce((sum, m) => sum + other.matchScore, 0) / group.members.length;

        if (avgWithGroup >= minGroupScore) {
          group.members.push(other);
          group.avgScore =
            group.members.reduce((sum, m) => sum + m.matchScore, 0) / group.members.length;
        }
      }

      if (group.members.length >= 2) {
        group.members.forEach((m) => used.add(m.user._id.toString()));
        suggestedGroups.push(group);
      }

      if (suggestedGroups.length >= 3) break; // Max 3 group suggestions
    }

    return { suggestedGroups };
  }

  _findCommonSubject(subjectsA, memberSubjects) {
    if (subjectsA?.length > 0) return subjectsA[0];
    return 'General Study';
  }
}

export default new MatchingService();
