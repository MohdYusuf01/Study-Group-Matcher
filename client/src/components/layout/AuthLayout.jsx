import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-auth flex flex-col">
      {/* Floating particles background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary-500/5 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl animate-float"
             style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-primary-600/5 rounded-full blur-3xl animate-float"
             style={{ animationDelay: '4s' }} />
      </div>

      {/* Top nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center
                        shadow-glow group-hover:shadow-glow-lg transition-shadow duration-300">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <span className="text-lg font-bold text-white">
            Study<span className="text-primary-400">Match</span>
          </span>
        </Link>
      </nav>

      {/* Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <Outlet />
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 text-center py-4 text-surface-500 text-xs">
        © {new Date().getFullYear()} StudyMatch. AI-Powered Study Group Matcher.
      </footer>
    </div>
  );
};

export default AuthLayout;
