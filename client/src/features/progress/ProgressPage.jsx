import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { HiOutlineFire, HiOutlineClock, HiOutlineStar } from 'react-icons/hi';
import { HiOutlineTrophy } from 'react-icons/hi2';
import { fetchMyProgress, fetchLeaderboard } from '../../store/slices/progressSlice';
import Loader from '../../components/common/Loader';

const ProgressPage = () => {
  const dispatch = useDispatch();
  const { myProgress, leaderboard, isLoading } = useSelector(state => state.progress);
  const { user } = useSelector(state => state.auth);

  useEffect(() => {
    dispatch(fetchMyProgress());
    dispatch(fetchLeaderboard());
  }, [dispatch]);

  if (isLoading || !myProgress) {
    return <div className="flex h-[80vh] items-center justify-center"><Loader size="lg" /></div>;
  }

  // Calculate XP progress to next level
  const xpForCurrentLevel = (myProgress.level - 1) * 500;
  const xpForNextLevel = myProgress.level * 500;
  const xpProgress = myProgress.xp - xpForCurrentLevel;
  const xpPercentage = Math.min((xpProgress / 500) * 100, 100);

  // Weekly Stats Chart Data
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const maxWeeklyMins = Math.max(...Object.values(myProgress.weeklyStats || {}).filter(v => typeof v === 'number'), 60);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
          <HiOutlineTrophy className="w-7 h-7 text-primary-400" />
          Progress & Achievements
        </h1>
        <p className="text-surface-400 mt-1">Track your study habits, earn badges, and climb the leaderboard.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Stats & Badges */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Level & XP Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 border-primary-500/30">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-600 to-violet-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
                <span className="text-2xl font-bold text-white">{myProgress.level}</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Level {myProgress.level}</h2>
                <p className="text-surface-400 text-sm">{myProgress.xp} Total XP</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-surface-300">Progress to Level {myProgress.level + 1}</span>
                <span className="text-primary-400 font-medium">{xpProgress} / 500 XP</span>
              </div>
              <div className="h-3 bg-surface-800 rounded-full overflow-hidden border border-surface-700">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${xpPercentage}%` }} 
                  className="h-full bg-gradient-to-r from-primary-600 to-violet-500 relative"
                >
                  <div className="absolute inset-0 bg-white/20 animate-pulse" />
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="glass-card p-5 text-center">
              <HiOutlineClock className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{myProgress.totalStudyHours.toFixed(1)}h</div>
              <div className="text-xs text-surface-400 uppercase tracking-wider mt-1">Total Time</div>
            </div>
            <div className="glass-card p-5 text-center border-orange-500/20">
              <HiOutlineFire className="w-8 h-8 text-orange-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{myProgress.currentStreak}</div>
              <div className="text-xs text-surface-400 uppercase tracking-wider mt-1">Day Streak</div>
            </div>
            <div className="glass-card p-5 text-center col-span-2 sm:col-span-1">
              <HiOutlineStar className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{myProgress.badges.length}</div>
              <div className="text-xs text-surface-400 uppercase tracking-wider mt-1">Badges Earned</div>
            </div>
          </div>

          {/* Weekly Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-6">This Week's Activity</h3>
            <div className="h-48 flex items-end justify-between gap-2">
              {daysOfWeek.map((day, i) => {
                const mins = myProgress.weeklyStats?.[i] || 0;
                const heightPct = Math.max((mins / maxWeeklyMins) * 100, 5); // min 5% height
                const isToday = new Date().getDay() === i;

                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="relative w-full flex justify-center h-full items-end">
                      <div className="absolute -top-8 bg-surface-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {mins}m
                      </div>
                      <motion.div 
                        initial={{ height: 0 }} 
                        animate={{ height: `${heightPct}%` }}
                        className={`w-full max-w-[40px] rounded-t-lg transition-colors ${isToday ? 'bg-primary-500' : 'bg-surface-700 group-hover:bg-primary-500/50'}`}
                      />
                    </div>
                    <span className={`text-xs ${isToday ? 'text-primary-400 font-bold' : 'text-surface-500'}`}>{day}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Badges */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-6">Earned Badges</h3>
            {myProgress.badges.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {myProgress.badges.map(badge => (
                  <div key={badge.id} className="bg-surface-800/50 rounded-2xl p-4 text-center border border-surface-700/50">
                    <div className="text-4xl mb-3">{badge.icon}</div>
                    <h4 className="text-sm font-bold text-white mb-1">{badge.name}</h4>
                    <p className="text-[10px] text-surface-400">{badge.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-surface-400 border border-dashed border-surface-700 rounded-2xl">
                Study regularly to start unlocking badges!
              </div>
            )}
          </motion.div>

        </div>

        {/* Right Column: Leaderboard */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-0 overflow-hidden flex flex-col h-[600px] lg:h-auto lg:sticky lg:top-24">
          <div className="p-6 border-b border-surface-800 bg-surface-900/50">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-xl">👑</span> Top Scholars
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {leaderboard.map((entry, index) => {
              const currentUserId = user?._id || user?.id;
              const isCurrentUser = Boolean(currentUserId && entry.user?._id === currentUserId);
              
              return (
                <div 
                  key={entry._id} 
                  className={`flex items-center gap-3 p-3 rounded-xl border ${
                    isCurrentUser 
                      ? 'bg-primary-900/20 border-primary-500/30 shadow-lg shadow-primary-500/10' 
                      : 'bg-surface-800/30 border-transparent hover:bg-surface-800 transition-colors'
                  }`}
                >
                  <div className="w-6 text-center font-bold text-surface-500">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                  </div>
                  
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-700 shrink-0">
                    {entry.user.avatar ? (
                      <img src={entry.user.avatar} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-lg font-bold">
                        {entry.user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-sm font-bold truncate ${isCurrentUser ? 'text-primary-300' : 'text-white'}`}>
                      {entry.user.name} {isCurrentUser && '(You)'}
                    </h4>
                    <p className="text-xs text-surface-400">Level {entry.level} • {entry.badges?.length || 0} Badges</p>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm font-bold text-primary-400">{entry.xp}</div>
                    <div className="text-[10px] text-surface-500 uppercase">XP</div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default ProgressPage;
