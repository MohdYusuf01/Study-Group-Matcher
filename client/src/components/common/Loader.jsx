import { motion } from 'framer-motion';

const Loader = ({ size = 'md', fullScreen = false }) => {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const spinner = (
    <div className={`${sizes[size]} relative`}>
      <div className="absolute inset-0 rounded-full border-2 border-surface-700" />
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary-500
                    animate-spin" />
    </div>
  );

  if (fullScreen) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-50 bg-surface-950/80 backdrop-blur-sm flex items-center
                 justify-center"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 relative">
            <div className="absolute inset-0 rounded-full border-2 border-surface-700" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent
                          border-t-primary-500 animate-spin" />
          </div>
          <p className="text-sm text-surface-400 animate-pulse-soft">Loading...</p>
        </div>
      </motion.div>
    );
  }

  return spinner;
};

export default Loader;
