import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiOutlineLightningBolt,
  HiOutlineFilter,
  HiOutlineUsers,
  HiOutlineAcademicCap,
  HiOutlineClock,
  HiOutlineChatAlt2,
} from 'react-icons/hi';
import { fetchMatches } from '../../store/slices/profileSlice';
import Loader from '../../components/common/Loader';

// ─── Match Score Ring ──────────────────────────────────────────

const ScoreRing = ({ score, size = 64 }) => {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getColor = (s) => {
    if (s >= 75) return '#10b981';
    if (s >= 50) return '#f59e0b';
    if (s >= 30) return '#6366f1';
    return '#64748b';
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(100, 116, 139, 0.2)"
          strokeWidth="4"
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getColor(score)}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold text-white">{score}%</span>
      </div>
    </div>
  );
};

// ─── Breakdown Bar ─────────────────────────────────────────────

const BreakdownBar = ({ label, value, color }) => (
  <div className="flex items-center gap-3">
    <span className="text-xs text-surface-400 w-20 shrink-0">{label}</span>
    <div className="flex-1 h-1.5 bg-surface-700 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
    <span className="text-xs text-surface-500 w-8 text-right">{value}%</span>
  </div>
);

// ─── Match Card ────────────────────────────────────────────────

const MatchCard = ({ match, index }) => {
  const [showBreakdown, setShowBreakdown] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card p-5 group"
    >
      <div className="flex items-start gap-4">
        {/* Score Ring */}
        <ScoreRing score={match.matchScore} />

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-semibold text-white truncate">
              {match.user?.name || 'Student'}
            </h3>
            {match.user?.isOnline && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            )}
          </div>
          <p className="text-xs text-surface-400 mb-3">
            {match.profile?.college || 'Unknown College'}
            {match.profile?.branch ? ` · ${match.profile.branch}` : ''}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {match.profile?.subjects?.slice(0, 4).map((subject) => (
              <span
                key={subject}
                className="px-2 py-0.5 rounded-md text-xs font-medium bg-primary-500/10
                         text-primary-400 border border-primary-500/20"
              >
                {subject}
              </span>
            ))}
            {match.profile?.subjects?.length > 4 && (
              <span className="px-2 py-0.5 rounded-md text-xs text-surface-500">
                +{match.profile.subjects.length - 4} more
              </span>
            )}
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-4 text-xs text-surface-500">
            <span className="flex items-center gap-1 capitalize">
              <HiOutlineAcademicCap className="w-3.5 h-3.5" />
              {match.profile?.skillLevel}
            </span>
            <span className="flex items-center gap-1 capitalize">
              <HiOutlineClock className="w-3.5 h-3.5" />
              {match.profile?.studyStyle?.replace(/_/g, ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-surface-700/30">
        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="text-xs text-surface-400 hover:text-primary-400 transition-colors"
        >
          {showBreakdown ? 'Hide' : 'Show'} breakdown
        </button>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg text-surface-400 hover:text-white
                           hover:bg-surface-700 transition-colors">
            <HiOutlineChatAlt2 className="w-4 h-4" />
          </button>
          <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-500/15
                           text-primary-400 hover:bg-primary-500/25 transition-colors">
            <HiOutlineUsers className="w-3.5 h-3.5 inline mr-1" />
            Invite to Group
          </button>
        </div>
      </div>

      {/* Breakdown */}
      {showBreakdown && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="mt-4 pt-4 border-t border-surface-700/30 space-y-2"
        >
          <BreakdownBar label="Subjects" value={match.breakdown.subjects} color="#6366f1" />
          <BreakdownBar label="Skill Level" value={match.breakdown.skillLevel} color="#8b5cf6" />
          <BreakdownBar label="Schedule" value={match.breakdown.availability} color="#10b981" />
          <BreakdownBar label="Goals" value={match.breakdown.studyGoals} color="#f59e0b" />
          <BreakdownBar label="College" value={match.breakdown.collegeBranch} color="#0ea5e9" />
        </motion.div>
      )}
    </motion.div>
  );
};

// ─── Matches Page ──────────────────────────────────────────────

const MatchesPage = () => {
  const dispatch = useDispatch();
  const { matches, totalCandidates, isMatchLoading, error } = useSelector(
    (state) => state.profile
  );

  useEffect(() => {
    dispatch(fetchMatches({ limit: 20 }));
  }, [dispatch]);

  if (isMatchLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader size="lg" />
          <p className="text-surface-400 text-sm mt-4">Finding your best matches...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-6">
          <HiOutlineAcademicCap className="w-10 h-10 text-amber-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Complete Your Profile First</h2>
        <p className="text-surface-400 text-sm mb-6 max-w-md">{error}</p>
        <Link to="/profile" className="btn-primary text-sm">
          Set Up Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <HiOutlineLightningBolt className="w-7 h-7 text-primary-400" />
            Find Partners
          </h1>
          <p className="text-surface-400 mt-1">
            {matches.length} match{matches.length !== 1 ? 'es' : ''} found from{' '}
            {totalCandidates} student{totalCandidates !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="btn-secondary text-sm self-start">
          <HiOutlineFilter className="w-4 h-4" />
          Filters
        </button>
      </motion.div>

      {/* Results */}
      {matches.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {matches.map((match, index) => (
            <MatchCard key={match.user?._id || index} match={match} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-20 h-20 rounded-2xl bg-surface-800 flex items-center justify-center mx-auto mb-6">
            <HiOutlineUsers className="w-10 h-10 text-surface-500" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">No Matches Yet</h3>
          <p className="text-surface-400 text-sm max-w-md mx-auto mb-6">
            We couldn't find compatible study partners yet. More students are joining every day!
          </p>
          <Link to="/profile" className="btn-primary text-sm">
            Update Your Profile
          </Link>
        </div>
      )}
    </div>
  );
};

export default MatchesPage;
