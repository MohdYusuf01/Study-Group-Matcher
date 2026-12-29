import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi';
import { verifyEmail } from '../../store/slices/authSlice';
import Loader from '../../components/common/Loader';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('No verification token found');
      return;
    }

    const verify = async () => {
      const result = await dispatch(verifyEmail(token));
      if (verifyEmail.fulfilled.match(result)) {
        setStatus('success');
      } else {
        setStatus('error');
        setErrorMessage(result.payload || 'Verification failed');
      }
    };

    verify();
  }, [token, dispatch]);

  if (status === 'loading') {
    return (
      <div className="glass-card p-8 sm:p-10 text-center">
        <div className="flex justify-center mb-6">
          <Loader size="lg" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Verifying Email...</h2>
        <p className="text-surface-400 text-sm">Please wait while we verify your email address.</p>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="glass-card p-8 sm:p-10 text-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-emerald-500/15 flex items-center justify-center"
        >
          <HiOutlineCheckCircle className="w-10 h-10 text-emerald-400" />
        </motion.div>
        <h2 className="text-xl font-bold text-white mb-2">Email Verified!</h2>
        <p className="text-surface-400 text-sm mb-6">
          Your email has been successfully verified. You can now access all features.
        </p>
        <Link to="/dashboard" id="verify-continue-btn" className="btn-primary text-sm">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 sm:p-10 text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-red-500/15 flex items-center justify-center"
      >
        <HiOutlineXCircle className="w-10 h-10 text-red-400" />
      </motion.div>
      <h2 className="text-xl font-bold text-white mb-2">Verification Failed</h2>
      <p className="text-surface-400 text-sm mb-6">{errorMessage}</p>
      <div className="flex flex-col gap-3">
        <Link to="/login" className="btn-primary text-sm">
          Go to Login
        </Link>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
