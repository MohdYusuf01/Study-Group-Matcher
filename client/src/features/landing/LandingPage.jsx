import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiOutlineLightningBolt,
  HiOutlineUsers,
  HiOutlineChatAlt2,
  HiOutlineCalendar,
  HiOutlineChartBar,
  HiOutlineSparkles,
  HiOutlineAcademicCap,
  HiOutlineStar,
} from 'react-icons/hi';
import Navbar from '../../components/layout/Navbar';

const features = [
  {
    icon: HiOutlineLightningBolt,
    title: 'AI Smart Matching',
    description: 'Get matched with compatible study partners based on subjects, skills, availability, and study style.',
    color: 'from-primary-500 to-violet-500',
  },
  {
    icon: HiOutlineUsers,
    title: 'Study Groups',
    description: 'Create or join focused study groups. Collaborate on specific subjects with like-minded peers.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: HiOutlineChatAlt2,
    title: 'Real-Time Chat',
    description: 'Communicate instantly with group members. Share resources, discuss problems, and stay connected.',
    color: 'from-sky-500 to-blue-500',
  },
  {
    icon: HiOutlineCalendar,
    title: 'Session Scheduler',
    description: 'Plan and schedule study sessions with calendar view, reminders, and meeting link integration.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: HiOutlineChartBar,
    title: 'Progress Tracking',
    description: 'Track study hours, topics completed, weekly goals, streaks, and see your growth over time.',
    color: 'from-rose-500 to-pink-500',
  },
  {
    icon: HiOutlineSparkles,
    title: 'AI Study Tools',
    description: 'Generate personalized study plans, solve doubts instantly, and get AI-powered recommendations.',
    color: 'from-fuchsia-500 to-purple-500',
  },
];

const stats = [
  { value: '10K+', label: 'Active Students' },
  { value: '2K+', label: 'Study Groups' },
  { value: '50K+', label: 'Hours Studied' },
  { value: '95%', label: 'Match Satisfaction' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-surface-950">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-auth" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px] animate-float" />
        <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-violet-500/10 rounded-full blur-[100px] animate-float"
             style={{ animationDelay: '3s' }} />

        <div className="relative max-w-6xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10
                     border border-primary-500/20 text-primary-400 text-sm font-medium mb-8"
          >
            <HiOutlineSparkles className="w-4 h-4" />
            AI-Powered Study Group Matching
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-tight mb-6"
          >
            Find Your Perfect
            <br />
            <span className="gradient-text">Study Partners</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg sm:text-xl text-surface-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Connect with compatible students, form productive study groups, and accelerate
            your learning journey with AI-powered recommendations.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/register" id="hero-cta-primary" className="btn-primary px-8 py-4 text-base">
              <HiOutlineAcademicCap className="w-5 h-5" />
              Get Started Free
            </Link>
            <Link to="/login" id="hero-cta-secondary" className="btn-secondary px-8 py-4 text-base">
              Sign In
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-surface-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Everything You Need to
              <span className="gradient-text"> Study Smarter</span>
            </h2>
            <p className="text-surface-400 text-lg max-w-2xl mx-auto">
              A complete ecosystem for collaborative learning, powered by AI and built for students.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="glass-card p-6 group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color}
                              flex items-center justify-center mb-4 shadow-lg
                              group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-surface-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Student Categories */}
      <section className="py-20 px-4 bg-surface-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Built for <span className="gradient-text-warm">Every Student</span>
            </h2>
            <p className="text-surface-400 text-lg">Whether you're preparing for placements, exams, or university courses.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                emoji: '💻',
                title: 'Placement Prep',
                items: ['DSA & Algorithms', 'Aptitude Tests', 'Interview Practice', 'System Design'],
                gradient: 'from-primary-600/20 to-violet-600/20',
                border: 'border-primary-500/20',
              },
              {
                emoji: '🎓',
                title: 'University Students',
                items: ['DBMS', 'Operating Systems', 'Computer Networks', 'Web Development'],
                gradient: 'from-emerald-600/20 to-teal-600/20',
                border: 'border-emerald-500/20',
              },
              {
                emoji: '🏆',
                title: 'Competitive Exams',
                items: ['GATE', 'CAT', 'UPSC', 'SSC'],
                gradient: 'from-amber-600/20 to-orange-600/20',
                border: 'border-amber-500/20',
              },
            ].map((category) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={`rounded-2xl bg-gradient-to-br ${category.gradient} border ${category.border} p-8`}
              >
                <div className="text-4xl mb-4">{category.emoji}</div>
                <h3 className="text-xl font-bold text-white mb-4">{category.title}</h3>
                <ul className="space-y-3">
                  {category.items.map((item) => (
                    <li key={item} className="flex items-center gap-3 text-surface-300 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-gradient-to-br from-primary-600/30 to-violet-600/30
                     border border-primary-500/20 p-12 sm:p-16 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl" />

            <div className="relative">
              <div className="flex justify-center mb-6">
                <div className="flex -space-x-3">
                  {['🧑‍💻', '👩‍🎓', '👨‍💼', '👩‍🔬', '🧑‍🏫'].map((emoji, i) => (
                    <div
                      key={i}
                      className="w-12 h-12 rounded-full bg-surface-800 border-2 border-surface-700
                               flex items-center justify-center text-xl"
                    >
                      {emoji}
                    </div>
                  ))}
                </div>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Study Smarter?
              </h2>
              <p className="text-surface-300 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of students who are already learning faster together.
                It's free to get started.
              </p>
              <Link to="/register" id="cta-bottom-register" className="btn-primary px-10 py-4 text-base">
                <HiOutlineStar className="w-5 h-5" />
                Join StudyMatch Today
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-800 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-sm font-semibold text-surface-300">StudyMatch</span>
          </div>
          <p className="text-surface-500 text-sm">
            © {new Date().getFullYear()} StudyMatch. AI-Powered Study Group Matcher.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
