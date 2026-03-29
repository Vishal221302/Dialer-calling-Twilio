import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { sendOtp, verifyOtp, resetPassword, clearAuthError } from '../../redux/auth/authActions';
import { Button } from '../../components/ui/Button';
import { Mail, ShieldCheck, CheckCircle2, ArrowLeft, KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const containerVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit:    { opacity: 0, x: -20 },
};

export default function ForgotPassword() {
  const [phase, setPhase]         = useState('email'); // 'email' | 'otp' | 'reset' | 'success'
  const [email, setEmail]         = useState('');
  const [otp, setOtp]             = useState(['', '', '', '', '', '']);
  const [passwords, setPasswords] = useState({ new: '', confirm: '' });
  const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  // Show error toasts from Redux
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAuthError());
    }
  }, [error, dispatch]);

  // ── Step 1: Send OTP ────────────────────────────────────────────────────────
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(sendOtp(email));
    if (result?.success) {
      toast.success('OTP sent! Check your email.');
      setPhase('otp');
    }
  };

  // ── OTP input helpers ────────────────────────────────────────────────────────
  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    if (value && index < 5) otpRefs[index + 1].current.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs[index - 1].current.focus();
    }
  };

  // ── Step 2: Verify OTP ──────────────────────────────────────────────────────
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(verifyOtp(email, otp.join('')));
    if (result?.success) {
      toast.success('OTP verified!');
      setPhase('reset');
    }
  };

  // ── Resend OTP ──────────────────────────────────────────────────────────────
  const handleResendOtp = async () => {
    const result = await dispatch(sendOtp(email));
    if (result?.success) {
      toast.success('New OTP sent to your email.');
      setOtp(['', '', '', '', '', '']);
      otpRefs[0].current.focus();
    }
  };

  // ── Step 3: Reset Password ──────────────────────────────────────────────────
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      toast.error('Passwords do not match.');
      return;
    }
    const result = await dispatch(resetPassword(email, otp.join(''), passwords.new));
    if (result?.success) {
      toast.success('Password reset successfully!');
      setPhase('success');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gray-900">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover opacity-30">
          <source src="https://assets.mixkit.co/videos/preview/mixkit-communication-technology-symbols-floating-on-blue-background-23741-large.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/60 via-transparent to-purple-900/60" />
        <div className="absolute inset-0 backdrop-blur-[3px]" />
      </div>

      <div className="w-full max-w-md p-1 bg-white/10 backdrop-blur-2xl rounded-[3rem] border border-white/20 shadow-2xl relative z-10 m-4 overflow-hidden">
        <div className="bg-white/90 dark:bg-gray-900/90 p-8 sm:p-10 rounded-[2.8rem] shadow-inner min-h-[480px] flex flex-col justify-center">
          <AnimatePresence mode="wait">

            {/* Phase: Email */}
            {phase === 'email' && (
              <motion.div key="email" {...containerVariants}>
                <IconBox icon={Mail} />
                <h2 className="text-[1.75rem] font-extrabold text-center mb-2 text-gray-900 dark:text-white tracking-tight">Reset Password</h2>
                <p className="text-center text-gray-500 dark:text-gray-400 text-sm mb-8 leading-relaxed">We'll send a 6-digit verification code to your email address.</p>
                <form onSubmit={handleEmailSubmit} className="space-y-6">
                  <FormInput label="Email Address" type="email" placeholder="admin@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                  <Button type="submit" className="w-full rounded-2xl py-6" disabled={loading}>
                    {loading ? 'Sending Code...' : 'Send Verification Code'}
                  </Button>
                </form>
              </motion.div>
            )}

            {/* Phase: OTP */}
            {phase === 'otp' && (
              <motion.div key="otp" {...containerVariants}>
                <IconBox icon={ShieldCheck} />
                <h2 className="text-[1.75rem] font-extrabold text-center mb-2 text-gray-900 dark:text-white tracking-tight">Verify OTP</h2>
                <p className="text-center text-gray-500 dark:text-gray-400 text-sm mb-8 leading-relaxed">
                  Enter the 6-digit code sent to <br />
                  <span className="font-bold text-gray-900 dark:text-gray-100">{email}</span>
                </p>
                <form onSubmit={handleOtpSubmit} className="space-y-8">
                  <div className="flex justify-between gap-2">
                    {otp.map((digit, i) => (
                      <input
                        key={i} ref={otpRefs[i]} type="text" maxLength={1} value={digit}
                        onChange={e => handleOtpChange(i, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(i, e)}
                        className="w-12 h-14 text-center text-xl font-bold bg-gray-50 dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                      />
                    ))}
                  </div>
                  <Button type="submit" className="w-full rounded-2xl py-6" disabled={loading || otp.includes('')}>
                    {loading ? 'Verifying...' : 'Verify Code'}
                  </Button>
                  <p className="text-center text-xs text-gray-500">
                    Didn't receive code?{' '}
                    <button type="button" onClick={handleResendOtp} disabled={loading}
                      className="text-indigo-600 font-bold hover:underline disabled:opacity-50">
                      Resend OTP
                    </button>
                  </p>
                </form>
              </motion.div>
            )}

            {/* Phase: Reset */}
            {phase === 'reset' && (
              <motion.div key="reset" {...containerVariants}>
                <IconBox icon={KeyRound} />
                <h2 className="text-[1.75rem] font-extrabold text-center mb-2 text-gray-900 dark:text-white tracking-tight">New Password</h2>
                <p className="text-center text-gray-500 dark:text-gray-400 text-sm mb-8 leading-relaxed">Create a strong password for your Twilio account.</p>
                <form onSubmit={handleResetSubmit} className="space-y-5">
                  <FormInput label="New Password" type="password" placeholder="••••••••" value={passwords.new}
                    onChange={e => setPasswords({ ...passwords, new: e.target.value })} required />
                  <FormInput label="Confirm Password" type="password" placeholder="••••••••" value={passwords.confirm}
                    onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} required />
                  <Button type="submit" className="w-full rounded-2xl py-6"
                    disabled={loading || !passwords.new || passwords.new !== passwords.confirm}>
                    {loading ? 'Updating...' : 'Reset Password'}
                  </Button>
                </form>
              </motion.div>
            )}

            {/* Phase: Success */}
            {phase === 'success' && (
              <motion.div key="success" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner shadow-emerald-500/20">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                </div>
                <h2 className="text-[1.75rem] font-extrabold text-center mb-2 text-gray-900 dark:text-white tracking-tight">Password Updated!</h2>
                <p className="text-center text-gray-500 dark:text-gray-400 text-sm mb-10 leading-relaxed">
                  Your password has been reset successfully. You can now log in with your new credentials.
                </p>
                <Link to="/login">
                  <Button className="w-full rounded-2xl py-6" variant="primary">Proceed to Login</Button>
                </Link>
              </motion.div>
            )}

          </AnimatePresence>

          {phase !== 'success' && (
            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
              <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-indigo-600 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function IconBox({ icon: Icon }) {
  return (
    <div className="flex justify-center mb-6">
      <div className="w-16 h-16 rounded-2xl p-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-lg shadow-indigo-500/20">
        <div className="w-full h-full rounded-[14px] bg-white dark:bg-gray-950 flex items-center justify-center">
          <Icon className="w-8 h-8 text-indigo-500" />
        </div>
      </div>
    </div>
  );
}

function FormInput({ label, ...props }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-widest">{label}</label>
      <input {...props} className="w-full px-5 py-3.5 rounded-2xl bg-gray-50/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none text-sm" />
    </div>
  );
}
