import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  HiOutlineLightningBolt,
  HiOutlineUsers,
  HiOutlineChatAlt2,
  HiOutlineCalendar,
  HiOutlineChartBar,
  HiOutlineSparkles,
  HiOutlineFire,
  HiOutlineClock,
} from 'react-icons/hi';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);

  const quickStats = [
    { label: "Today's Study", value: '2h 30m', icon: HiOutlineClock, color: 'text-primary-400', bg: 'bg-primary-500/10' },
    { label: 'Current Streak', value: '7 days', icon: HiOutlineFire, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Groups Joined', value: '3', icon: HiOutlineUsers, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'XP Earned', value: '1,250', icon: HiOutlineSparkles, color: 'text-violet-400', bg: 'bg-violet-500/10' },
  ];

  const quickActions = [
    { label: 'Find Partners', icon: HiOutlineLightningBolt, path: '/matches', color: 'from-primary-600 to-violet-600' },
    { label: 'My Groups', icon: HiOutlineUsers, path: '/groups', color: 'from-emerald-600 to-teal-600' },
    { label: 'Messages', icon: HiOutlineChatAlt2, path: '/chat', color: 'from-sky-600 to-blue-600' },
    { label: 'Sessions', icon: HiOutlineCalendar, path: '/sessions', color: 'from-amber-600 to-orange-600' },
    { label: 'Progress', icon: HiOutlineChartBar, path: '/progress', color: 'from-rose-600 to-pink-600' },
    { label: 'AI Tools', icon: HiOutlineSparkles, path: '/ai', color: 'from-fuchsia-600 to-purple-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
          Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] || 'Student'}</span>! 👋
        </h1>
        <p className="text-surface-400">
          Here's an overview of your study progress and activities.
        </p>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {quickStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            className="glass-card p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-sm text-surface-400 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick Actions Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action, i) => (
            <Link
              key={action.label}
              to={action.path}
              id={`dashboard-action-${action.label.toLowerCase().replace(/\s/g, '-')}`}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + i * 0.05 }}
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center gap-3 p-5 rounded-2xl
                         bg-surface-800/50 border border-surface-700/50
                         hover:border-surface-600 transition-colors cursor-pointer"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color}
                              flex items-center justify-center shadow-lg`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-medium text-surface-300">{action.label}</span>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Upcoming Sessions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Sessions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineCalendar className="w-5 h-5 text-primary-400" />
            Upcoming Sessions
          </h3>
          <div className="space-y-3">
            {[
              { title: 'DSA Problem Solving', time: 'Today, 6:00 PM', group: 'DSA Placement Batch', members: 4 },
              { title: 'DBMS Normalization', time: 'Tomorrow, 10:00 AM', group: 'CS Core Group', members: 6 },
              { title: 'React Hooks Deep Dive', time: 'Wed, 4:00 PM', group: 'Web Dev Masters', members: 5 },
            ].map((session) => (
              <div
                key={session.title}
                className="flex items-center justify-between p-4 rounded-xl bg-surface-800/50
                         border border-surface-700/30 hover:border-surface-600 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-white">{session.title}</p>
                  <p className="text-xs text-surface-400 mt-1">
                    {session.group} · {session.members} members
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-primary-400">{session.time}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/sessions" className="block text-center mt-4 text-sm text-primary-400 hover:text-primary-300 transition-colors">
            View all sessions →
          </Link>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineChartBar className="w-5 h-5 text-emerald-400" />
            Recent Activity
          </h3>
          <div className="space-y-4">
            {[
              { text: 'Completed 2 Pomodoro sessions', time: '30 min ago', emoji: '🍅' },
              { text: 'Earned "7-Day Streak" badge', time: '1 hour ago', emoji: '🔥' },
              { text: 'Joined "Web Dev Masters" group', time: '3 hours ago', emoji: '👥' },
              { text: 'Solved 5 DSA problems', time: 'Yesterday', emoji: '✅' },
              { text: 'AI generated your MERN study plan', time: 'Yesterday', emoji: '🤖' },
            ].map((activity, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-lg mt-0.5">{activity.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm text-surface-200">{activity.text}</p>
                  <p className="text-xs text-surface-500 mt-0.5">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
