import { NavLink } from 'react-router-dom';
import {
  HiOutlineViewGrid,
  HiOutlineUsers,
  HiOutlineLightningBolt,
  HiOutlineCalendar,
  HiOutlineChartBar,
  HiOutlineChatAlt2,
  HiOutlineAcademicCap,
  HiOutlineStar,
  HiOutlineSparkles,
  HiOutlineShieldCheck
} from 'react-icons/hi';
import { useSelector } from 'react-redux';

const sidebarLinks = [
  { path: '/dashboard', icon: HiOutlineViewGrid, label: 'Dashboard' },
  { path: '/matches', icon: HiOutlineLightningBolt, label: 'Find Partners' },
  { path: '/groups', icon: HiOutlineUsers, label: 'Study Groups' },
  { path: '/chat', icon: HiOutlineChatAlt2, label: 'Messages' },
  { path: '/sessions', icon: HiOutlineCalendar, label: 'Sessions' },
  { path: '/study-room', icon: HiOutlineAcademicCap, label: 'Study Room' },
  { path: '/progress', icon: HiOutlineChartBar, label: 'Progress' },
  { path: '/achievements', icon: HiOutlineStar, label: 'Achievements' },
  { path: '/ai-tools', icon: HiOutlineSparkles, label: 'AI Tools' },
];

const Sidebar = () => {
  const { user } = useSelector(state => state.auth);

  return (
    <aside className="hidden lg:flex flex-col w-64 h-[calc(100vh-4rem)] fixed top-16 left-0
                     bg-surface-900/50 border-r border-surface-700/50 py-6 px-3">
      <nav className="flex-1 space-y-1">
        {sidebarLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            id={`sidebar-${link.label.toLowerCase().replace(/\s/g, '-')}`}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
               transition-all duration-200 group
               ${isActive
                 ? 'bg-primary-500/15 text-primary-400 shadow-sm'
                 : 'text-surface-400 hover:text-white hover:bg-surface-800'
               }`
            }
          >
            <link.icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
            <span>{link.label}</span>
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <>
            <div className="my-4 border-t border-surface-700/50" />
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                 transition-all duration-200 group
                 ${isActive
                   ? 'bg-fuchsia-500/15 text-fuchsia-400 shadow-sm'
                   : 'text-surface-400 hover:text-white hover:bg-surface-800'
                 }`
              }
            >
              <HiOutlineShieldCheck className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
              <span>Admin Panel</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Bottom card */}
      <div className="mt-4 mx-1 p-4 rounded-xl bg-gradient-to-br from-primary-600/20 to-violet-600/20
                     border border-primary-500/10">
        <div className="flex items-center gap-2 mb-2">
          <HiOutlineSparkles className="w-5 h-5 text-primary-400" />
          <span className="text-sm font-semibold text-white">AI Study Plan</span>
        </div>
        <p className="text-xs text-surface-400 mb-3">
          Get a personalized study roadmap powered by AI
        </p>
        <NavLink
          to="/ai-tools"
          className="block w-full text-center py-2 px-3 rounded-lg bg-primary-600/30
                   text-primary-300 text-xs font-medium hover:bg-primary-600/40
                   transition-colors"
        >
          Generate Plan →
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
