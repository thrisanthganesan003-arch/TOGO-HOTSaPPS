import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Eye, EyeOff, ArrowLeft, Radio, ShieldCheck, Zap } from 'lucide-react';
import { Logo } from '../components/Logo';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Please enter your username or email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(identifier.trim(), password);
      showToast(`Signed in as @${user.username}`, 'success');
      navigate('/feed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10 text-[#1A0B2E] dark:text-purple-50">
      <AnimatedBackground variant="auth" />

      <div className="w-full max-w-4xl grid lg:grid-cols-12 gap-6 items-stretch togo-page-enter">
        {/* Left Atmospheric Brand Showcase (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden rounded-[2rem] p-8 bg-gradient-to-br from-[#140724] via-[#2E1065] to-[#580923] text-white border border-purple-300/20 shadow-2xl flex-col justify-between">
          <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-rose-500/25 blur-3xl pointer-events-none" />
          <div className="space-y-6 relative">
            <Logo size="lg" showTagline tone="light" animated />
            <div className="pt-4 space-y-3">
              <h2 className="font-display text-3xl font-extrabold leading-tight">
                Step back into your local pulse.
              </h2>
              <p className="text-sm text-purple-200/80 leading-relaxed">
                Share updates, photos, and live reactions with everyone connected to your space.
              </p>
            </div>
          </div>

          <div className="relative space-y-3 pt-6 border-t border-white/12 text-xs text-purple-100/85">
            <div className="flex items-center gap-2.5">
              <Radio className="w-4 h-4 text-rose-400" />
              <span>Real-time Wi-Fi presence &amp; instant sync</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Zap className="w-4 h-4 text-purple-300" />
              <span>Zero-latency local photo &amp; post feed</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Private host storage with encrypted credentials</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="togo-card rounded-[2rem] p-6 sm:p-8 space-y-6">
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
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Welcome back</h1>
              <p className="text-sm text-purple-900/65 dark:text-purple-200/70 mt-1">
                Sign in to TOGO on your local network
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-sm font-medium text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-purple-900/65 dark:text-purple-200/70 mb-1.5">
                  Username or Email
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="aarav_s or aarav@college.local"
                  className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/70 transition-all"
                />
              </div>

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
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-white/80 dark:bg-[#120720]/75 px-4 py-3 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/70 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-purple-400 hover:text-rose-500 transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold togo-gradient-primary text-white shadow-lg shadow-rose-600/25 disabled:opacity-60 togo-btn"
              >
                <LogIn className="w-4 h-4" />
                {submitting ? 'Signing in...' : 'Sign In to TOGO'}
              </button>
            </form>

            <p className="text-center text-sm text-purple-900/65 dark:text-purple-200/70">
              New to this network?{' '}
              <Link
                to="/register"
                className="font-bold text-rose-600 dark:text-rose-300 hover:underline"
              >
                Create a TOGO account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
