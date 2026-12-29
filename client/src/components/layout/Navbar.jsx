import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineBell,
  HiOutlineLogout,
  HiOutlineUser,
  HiOutlineCog,
} from 'react-icons/hi';
import { logout } from '../../store/slices/authSlice';

const Navbar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/matches', label: 'Find Partners' },
    { path: '/groups', label: 'Groups' },
    { path: '/sessions', label: 'Sessions' },
  ];

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-surface-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" id="nav-logo">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center
                          shadow-glow group-hover:shadow-glow-lg transition-shadow duration-300">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-lg font-bold text-white hidden sm:block">
              Study<span className="text-primary-400">Match</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  id={`nav-${link.label.toLowerCase().replace(' ', '-')}`}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    ${isActive(link.path)
                      ? 'bg-primary-500/15 text-primary-400'
                      : 'text-surface-400 hover:text-white hover:bg-surface-800'
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <button
                  id="nav-notifications"
                  className="relative p-2 rounded-lg text-surface-400 hover:text-white
                           hover:bg-surface-800 transition-all duration-200"
                >
                  <HiOutlineBell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-accent-rose rounded-full" />
                </button>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    id="nav-profile-menu"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-800
                             transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-violet-500
                                  flex items-center justify-center text-white font-semibold text-sm">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-surface-300">
                      {user?.name?.split(' ')[0]}
                    </span>
                  </button>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 glass-card rounded-xl p-2 shadow-xl"
                      >
                        <div className="px-3 py-2 border-b border-surface-700/50 mb-1">
                          <p className="text-sm font-medium text-white">{user?.name}</p>
                          <p className="text-xs text-surface-400 truncate">{user?.email}</p>
                        </div>
                        <Link
                          to="/profile"
                          id="nav-profile-link"
                          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-surface-300
                                   hover:bg-surface-700 hover:text-white transition-colors"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <HiOutlineUser className="w-4 h-4" />
                          Profile
                        </Link>
                        <Link
                          to="/settings"
                          id="nav-settings-link"
                          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-surface-300
                                   hover:bg-surface-700 hover:text-white transition-colors"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <HiOutlineCog className="w-4 h-4" />
                          Settings
                        </Link>
                        <button
                          id="nav-logout-btn"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm
                                   text-red-400 hover:bg-red-500/10 transition-colors mt-1"
                        >
                          <HiOutlineLogout className="w-4 h-4" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  id="nav-login"
                  className="btn-ghost text-sm px-4 py-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  id="nav-register"
                  className="btn-primary text-sm px-4 py-2"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            {isAuthenticated && (
              <button
                id="nav-mobile-toggle"
                className="md:hidden p-2 rounded-lg text-surface-400 hover:text-white
                         hover:bg-surface-800 transition-all"
                onClick={() => setIsMobileOpen(!isMobileOpen)}
              >
                {isMobileOpen ? (
                  <HiOutlineX className="w-5 h-5" />
                ) : (
                  <HiOutlineMenu className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileOpen && isAuthenticated && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-surface-700/50 overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors
                    ${isActive(link.path)
                      ? 'bg-primary-500/15 text-primary-400'
                      : 'text-surface-400 hover:text-white hover:bg-surface-800'
                    }`}
                  onClick={() => setIsMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
