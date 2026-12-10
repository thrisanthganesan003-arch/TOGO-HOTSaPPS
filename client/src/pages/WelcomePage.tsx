import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wifi,
  Share2,
  ShieldCheck,
  Zap,
  Smartphone,
  ArrowRight,
  Copy,
  Check,
  Sun,
  Moon,
  Sparkles,
  Radio,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { api } from '../services/api';
import { NetworkInfo } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { copyToClipboard } from '../utils/format';

export function WelcomePage() {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  useEffect(() => {
    api
      .getNetworkInfo()
      .then(setNetworkInfo)
      .catch(() => setNetworkInfo(null));
  }, []);

  const handleCopy = async (url: string) => {
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedUrl(url);
      showToast('Local address copied!', 'success');
      setTimeout(() => setCopiedUrl(null), 2000);
    }
  };

  return (
    <div className="min-h-screen relative text-[#1A0B2E] dark:text-purple-50 overflow-hidden">
      <AnimatedBackground variant="hero" />

      {/* Floating Glass Navbar */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-5">
        <div className="togo-glass border border-purple-200/70 dark:border-purple-500/20 rounded-3xl px-4 sm:px-6 py-3 flex items-center justify-between shadow-lg shadow-purple-950/5">
          <Logo size="md" showTagline animated />
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 rounded-2xl bg-white/80 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-500/25 text-purple-900 dark:text-purple-200 togo-btn"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/login"
              className="px-4 py-2 rounded-2xl text-sm font-bold text-[#1A0B2E] dark:text-purple-100 hover:bg-purple-500/10 transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="px-4 sm:px-5 py-2.5 rounded-2xl text-sm font-bold togo-gradient-primary text-white shadow-lg shadow-rose-600/25 togo-btn"
            >
              Join TOGO
            </Link>
          </div>
        </div>
      </header>

      {/* Main Editorial Hero */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-16 togo-page-enter">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Hero Story & Bento Grid */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-rose-500/12 via-purple-500/12 to-violet-500/12 border border-rose-400/30 dark:border-purple-400/30 text-rose-700 dark:text-purple-200 text-xs font-bold tracking-wide">
              <Radio className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              ZERO-INTERNET LOCAL WI-FI &amp; HOTSPOT NETWORK
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.08]">
                Connect. Share.{' '}
                <span className="togo-gradient-text togo-animated-gradient block sm:inline">
                  Move Together.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-purple-950/75 dark:text-purple-200/75 max-w-2xl leading-relaxed">
                <strong className="font-bold text-[#1A0B2E] dark:text-white">TOGO</strong> transforms
                any shared Wi-Fi router or mobile hotspot into a fast, private social hub—stream
                live updates, photos, reactions, and replies across nearby devices with zero cloud
                lag.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm sm:text-base font-bold togo-gradient-primary text-white shadow-xl shadow-rose-600/25 togo-btn"
              >
                Create TOGO Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm sm:text-base font-bold togo-card text-[#1A0B2E] dark:text-white hover:border-rose-400/60 togo-btn"
              >
                <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-300" />
                Sign In to Network
              </Link>
            </div>

            {/* Asymmetric Bento Trio */}
            <div className="grid sm:grid-cols-12 gap-3.5 pt-2">
              <div className="sm:col-span-12 md:col-span-6 p-5 rounded-3xl bg-gradient-to-br from-[#1E0B36] via-[#2E1065] to-[#580923] text-white shadow-xl shadow-purple-950/25 border border-purple-300/20 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="p-2.5 rounded-2xl bg-white/10 text-rose-300">
                    <Zap className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-200/80">
                    Socket.IO Live
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="font-display text-base font-bold">Real-Time Local Pulse</h3>
                  <p className="text-xs text-purple-100/75 mt-1 leading-relaxed">
                    Instant posts, live likes, comments, and active presence across every device on
                    your LAN.
                  </p>
                </div>
              </div>

              <div className="sm:col-span-6 md:col-span-3 p-4.5 rounded-3xl togo-card flex flex-col justify-between">
                <span className="w-10 h-10 rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-300 flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </span>
                <div className="mt-4">
                  <h3 className="font-display text-sm font-bold">Media Stream</h3>
                  <p className="text-xs text-purple-900/65 dark:text-purple-200/65 mt-1">
                    Fast JPG, PNG &amp; WEBP sharing directly on host.
                  </p>
                </div>
              </div>

              <div className="sm:col-span-6 md:col-span-3 p-4.5 rounded-3xl togo-card flex flex-col justify-between">
                <span className="w-10 h-10 rounded-2xl bg-purple-500/15 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div className="mt-4">
                  <h3 className="font-display text-sm font-bold">Self-Hosted</h3>
                  <p className="text-xs text-purple-900/65 dark:text-purple-200/65 mt-1">
                    SQLite vault, bcrypt auth &amp; HTTP-only sessions.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: TOGO Mobile Access Signal Card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] p-6 sm:p-7 bg-gradient-to-br from-[#160829] via-[#260D4A] to-[#420720] text-white border border-purple-300/20 shadow-2xl shadow-purple-950/40 space-y-5">
              <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-rose-500/25 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-purple-500/25 blur-3xl pointer-events-none" />

              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl togo-gradient-primary flex items-center justify-center shadow-lg shadow-rose-600/35 shrink-0">
                    <Smartphone className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold">Join From Mobile</h2>
                    <p className="text-xs text-purple-200/75">
                      Same Wi-Fi or mobile hotspot
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-bold text-emerald-300 border border-emerald-400/25">
                  <Wifi className="w-3 h-3" /> Ready
                </span>
              </div>

              <div className="relative space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-purple-200/70">
                  Host Local IPv4 Endpoints
                </p>
                {networkInfo && networkInfo.addresses.length > 0 ? (
                  <div className="space-y-2">
                    {networkInfo.addresses.map((addr) => (
                      <div
                        key={`${addr.interfaceName}-${addr.address}`}
                        className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-white/8 border border-white/12 backdrop-blur-md"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-mono font-bold text-rose-300 truncate">
                            {addr.url}
                          </p>
                          <p className="text-[11px] text-purple-200/65 truncate">
                            {addr.interfaceName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(addr.url)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/15 hover:bg-rose-500 text-white transition-colors shrink-0 togo-btn"
                        >
                          {copiedUrl === addr.url ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-300" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-white/8 border border-white/12 text-xs text-purple-100/80">
                    Open <span className="font-mono font-bold text-rose-300">http://&lt;HOST-LAN-IP&gt;:3000</span> on
                    connected mobile browsers.
                  </div>
                )}
              </div>

              <ol className="relative space-y-2.5 text-xs text-purple-100/85 border-t border-white/12 pt-4">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full togo-gradient-primary text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <span>Connect this host laptop and mobile devices to the same Wi-Fi or hotspot.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full togo-gradient-primary text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <span>Allow port {networkInfo?.port ?? 3000} (Node.js) in Windows Defender Firewall on Private networks.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full togo-gradient-primary text-white font-bold flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <span>Enter the IPv4 URL above in Chrome or Safari—zero internet required.</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
