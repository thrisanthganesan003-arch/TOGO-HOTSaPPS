import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Eye, EyeOff, ArrowLeft, Sparkles, Users, Image as ImageIcon } from 'lucide-react';
import { Logo } from '../components/Logo';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username.trim())) {
      setError('Username must be 3–24 characters using only letters, numbers, or underscores.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        confirm_password: confirmPassword,
      });
      showToast('Welcome to TOGO!', 'success');
      navigate('/feed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10 text-[#1A0B2E] dark:text-purple-50">
      <AnimatedBackground variant="auth" />

      <div className="w-full max-w-4xl grid lg:grid-cols-12 gap-6 items-stretch togo-page-enter">
        {/* Left Brand Showcase (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden rounded-[2rem] p-8 bg-gradient-to-br from-[#2E1065] via-[#4C0519] to-[#140724] text-white border border-purple-300/20 shadow-2xl flex-col justify-between">
          <div className="absolute -bottom-24 -right-16 w-64 h-64 rounded-full bg-purple-500/25 blur-3xl pointer-events-none" />
          <div className="space-y-6 relative">
            <Logo size="lg" showTagline tone="light" animated />
            <div className="pt-4 space-y-3">
              <h2 className="font-display text-3xl font-extrabold leading-tight">
                Claim your identity on TOGO.
              </h2>
              <p className="text-sm text-purple-200/80 leading-relaxed">
                Create your profile in seconds and connect immediately with peers on the same Wi-Fi
                or hotspot.
              </p>
            </div>
          </div>

          <div className="relative space-y-3 pt-6 border-t border-white/12 text-xs text-purple-100/85">
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-rose-400" />
              <span>Follow people &amp; track who is live nearby</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ImageIcon className="w-4 h-4 text-purple-300" />
              <span>Share moments &amp; full-res photos locally</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-lavender-300 text-violet-300" />
              <span>Real-time notifications for likes &amp; replies</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="togo-card rounded-[2rem] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-800/70 dark:text-purple-200/70 hover:text-rose-600 dark:hover:text-rose-300 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Home
              </Link>
              <div className="lg:hidden">
                <Logo size="sm" />
              </div>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                Create your account
              </h1>
              <p className="text-sm text-purple-900/65 dark:text-purple-200/70 mt-1">
                Join the local TOGO community
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-sm font-medium text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/70 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="aarav_s"
                    className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/70 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aarav@college.local"
                  className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/70 transition-all"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/70 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-rose-500 transition-colors"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/70 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold togo-gradient-primary text-white shadow-lg shadow-rose-600/25 disabled:opacity-60 togo-btn mt-1"
              >
                <UserPlus className="w-4 h-4" />
                {submitting ? 'Creating account...' : 'Create TOGO Account'}
              </button>
            </form>

            <p className="text-center text-sm text-purple-900/65 dark:text-purple-200/70">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-rose-600 dark:text-rose-300 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
