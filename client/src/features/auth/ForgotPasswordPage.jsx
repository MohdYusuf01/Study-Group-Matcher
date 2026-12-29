import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { HiOutlineMail, HiOutlineArrowLeft } from 'react-icons/hi';
import { forgotPassword, clearError, clearMessage } from '../../store/slices/authSlice';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { isLoading, error, message } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(forgotPassword(email));
    if (forgotPassword.fulfilled.match(result)) {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="glass-card p-8 sm:p-10 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary-500/15 flex items-center justify-center"
        >
          <HiOutlineMail className="w-8 h-8 text-primary-400" />
        </motion.div>
        <h2 className="text-xl font-bold text-white mb-2">Check Your Email</h2>
        <p className="text-surface-400 text-sm mb-6">
          If an account exists for <span className="text-white font-medium">{email}</span>, 
          we've sent a password reset link.
        </p>
        <Link to="/login" className="btn-secondary text-sm">
          <HiOutlineArrowLeft className="w-4 h-4" />
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 sm:p-10">
      <div className="text-center mb-8">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-white mb-2"
        >
          Forgot Password?
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-surface-400 text-sm"
        >
          Enter your email and we'll send you a reset link
        </motion.p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="forgot-email" className="input-label">Email Address</label>
          <div className="relative">
            <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500" />
            <input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) dispatch(clearError());
              }}
              placeholder="you@example.com"
              className="input pl-12"
              required
              autoComplete="email"
            />
          </div>
        </div>

        <button
          type="submit"
          id="forgot-submit-btn"
          disabled={isLoading}
          className="btn-primary w-full py-3.5 text-sm"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Sending...
            </div>
          ) : (
            'Send Reset Link'
          )}
        </button>
      </form>

      <p className="text-center mt-6 text-sm text-surface-400">
        Remember your password?{' '}
        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default ForgotPasswordPage;
