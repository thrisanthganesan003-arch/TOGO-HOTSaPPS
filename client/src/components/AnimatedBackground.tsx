import React from 'react';

interface AnimatedBackgroundProps {
  variant?: 'app' | 'hero' | 'auth' | 'splash';
}

const PARTICLES = [
  { left: '8%', top: '82%', size: 4, duration: '11s', delay: '0s', tone: 'rose' },
  { left: '18%', top: '65%', size: 6, duration: '14s', delay: '1.5s', tone: 'purple' },
  { left: '29%', top: '88%', size: 3, duration: '10s', delay: '3s', tone: 'lavender' },
  { left: '42%', top: '74%', size: 5, duration: '15s', delay: '0.8s', tone: 'rose' },
  { left: '56%', top: '90%', size: 4, duration: '12s', delay: '2.2s', tone: 'purple' },
  { left: '68%', top: '70%', size: 6, duration: '16s', delay: '4s', tone: 'lavender' },
  { left: '79%', top: '84%', size: 3, duration: '11s', delay: '1.2s', tone: 'rose' },
  { left: '91%', top: '76%', size: 5, duration: '13s', delay: '2.8s', tone: 'purple' },
];

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({ variant = 'app' }) => {
  const isSplash = variant === 'splash';
  const isHero = variant === 'hero' || variant === 'auth';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none transition-colors duration-500"
    >
      {/* Base Surface */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isSplash
            ? 'bg-gradient-to-br from-[#0c0417] via-[#1a0b2e] to-[#32061b]'
            : 'bg-gradient-to-br from-[#faf7ff] via-[#f5effd] to-[#fff5f7] dark:from-[#090412] dark:via-[#140826] dark:to-[#1f0618]'
        }`}
      />

      {/* Animated Aurora Gradient Blobs */}
      <div
        className={`togo-aurora-1 absolute -top-36 -left-32 rounded-full blur-3xl ${
          isSplash
            ? 'w-[36rem] h-[36rem] bg-rose-600/25'
            : isHero
              ? 'w-[34rem] h-[34rem] bg-rose-500/18 dark:bg-rose-600/22'
              : 'w-[28rem] h-[28rem] bg-rose-500/12 dark:bg-rose-700/18'
        }`}
      />
      <div
        className={`togo-aurora-2 absolute top-1/4 -right-36 rounded-full blur-3xl ${
          isSplash
            ? 'w-[40rem] h-[40rem] bg-purple-600/30'
            : isHero
              ? 'w-[38rem] h-[38rem] bg-purple-500/20 dark:bg-purple-700/26'
              : 'w-[32rem] h-[32rem] bg-purple-500/12 dark:bg-purple-800/22'
        }`}
      />
      <div
        className={`togo-aurora-1 absolute -bottom-44 left-1/3 rounded-full blur-3xl ${
          isSplash
            ? 'w-[34rem] h-[34rem] bg-violet-400/15'
            : isHero
              ? 'w-[30rem] h-[30rem] bg-fuchsia-400/14 dark:bg-rose-900/25'
              : 'w-[26rem] h-[26rem] bg-violet-300/20 dark:bg-violet-900/20'
        }`}
      />

      {/* Abstract Orbital Geometric Shapes */}
      <svg
        viewBox="0 0 1200 900"
        fill="none"
        className={`absolute inset-0 w-full h-full ${
          isSplash ? 'opacity-35' : isHero ? 'opacity-30 dark:opacity-25' : 'opacity-18 dark:opacity-15'
        }`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="togoOrbitGradA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E11D48" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#7C3AED" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="togoOrbitGradB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#9F1239" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        <g className="togo-orbit-slow" style={{ transformOrigin: '940px 180px' }}>
          <circle
            cx="940"
            cy="180"
            r="220"
            stroke="url(#togoOrbitGradA)"
            strokeWidth="1.5"
            strokeDasharray="16 14"
          />
          <circle cx="940" cy="-40" r="5" fill="#F43F5E" fillOpacity="0.65" />
        </g>

        <g className="togo-orbit-reverse" style={{ transformOrigin: '210px 720px' }}>
          <circle
            cx="210"
            cy="720"
            r="260"
            stroke="url(#togoOrbitGradB)"
            strokeWidth="1.5"
            strokeDasharray="24 18"
          />
          <circle cx="470" cy="720" r="4.5" fill="#A855F7" fillOpacity="0.65" />
        </g>

        {/* Subtle flowing ribbon curve */}
        <path
          d="M-80 540 C 260 410, 540 690, 1280 420"
          stroke="url(#togoOrbitGradA)"
          strokeWidth="1.25"
        />
      </svg>

      {/* Lightweight Floating Luminous Particles */}
      <div className="absolute inset-0">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`togo-particle absolute rounded-full ${
              p.tone === 'rose'
                ? 'bg-rose-500/45 dark:bg-rose-400/40 shadow-[0_0_10px_rgba(244,63,94,0.45)]'
                : p.tone === 'purple'
                  ? 'bg-purple-600/40 dark:bg-purple-400/40 shadow-[0_0_10px_rgba(168,85,247,0.45)]'
                  : 'bg-violet-400/45 dark:bg-violet-300/35 shadow-[0_0_8px_rgba(196,181,253,0.4)]'
            }`}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Ultra-subtle fine grid texture on hero/auth */}
      {isHero && (
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.045]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
      )}
    </div>
  );
};
