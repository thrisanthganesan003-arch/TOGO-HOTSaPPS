import { AnimatedBackground } from './AnimatedBackground';

interface SplashScreenProps {
  fadingOut: boolean;
}

const LETTERS = [
  { char: 'T', delay: '520ms', accent: false },
  { char: 'O', delay: '630ms', accent: true },
  { char: 'G', delay: '740ms', accent: false },
  { char: 'O', delay: '850ms', accent: true },
];

export function SplashScreen({ fadingOut }: SplashScreenProps) {
  return (
    <div
      role="status"
      aria-label="Loading TOGO"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center text-white select-none transition-all duration-600 ease-out ${
        fadingOut ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <AnimatedBackground variant="splash" />

      <div className="relative z-10 flex flex-col items-center px-6">
        {/* Radial Aura Glow Behind Emblem */}
        <div className="relative flex flex-col sm:flex-row items-center gap-5 sm:gap-6">
          <div className="relative">
            <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-rose-600/35 via-purple-600/35 to-violet-400/20 blur-2xl animate-pulse" />
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-[2rem] p-3 bg-gradient-to-br from-[#1A0B2E]/95 via-[#2E1065]/90 to-[#580923]/95 border border-purple-300/25 shadow-2xl shadow-rose-950/60 togo-splash-emblem">
              <svg viewBox="0 0 120 120" fill="none" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="splashArc" x1="16" y1="96" x2="104" y2="24" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F43F5E" />
                    <stop offset="50%" stopColor="#A855F7" />
                    <stop offset="100%" stopColor="#DDD6FE" />
                  </linearGradient>
                  <linearGradient id="splashCore" x1="58" y1="42" x2="96" y2="82" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FB7185" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>

                <circle
                  cx="60"
                  cy="60"
                  r="42"
                  stroke="url(#splashArc)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="togo-splash-ring"
                />
                <path
                  d="M35 43H69M52 43V81"
                  stroke="#FFFFFF"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="togo-splash-stroke"
                  style={{ animationDelay: '320ms' }}
                />
                <circle
                  cx="79"
                  cy="63"
                  r="14.5"
                  stroke="url(#splashCore)"
                  strokeWidth="8"
                  className="togo-splash-stroke"
                  style={{ animationDelay: '460ms' }}
                />
                <circle
                  cx="96"
                  cy="32"
                  r="6.5"
                  fill="#F43F5E"
                  className="togo-splash-node"
                  style={{ animationDelay: '780ms' }}
                />
                <circle
                  cx="25"
                  cy="84"
                  r="5"
                  fill="#C4B5FD"
                  className="togo-splash-node"
                  style={{ animationDelay: '900ms' }}
                />
              </svg>
            </div>
          </div>

          {/* Staggered Custom TOGO Wordmark */}
          <div className="flex flex-col items-center sm:items-start">
            <h1 className="font-display text-5xl sm:text-6xl font-extrabold tracking-[0.22em] leading-none flex items-center">
              {LETTERS.map((item, index) => (
                <span
                  key={index}
                  className={`togo-splash-letter ${
                    item.accent
                      ? 'bg-gradient-to-b from-rose-300 via-rose-400 to-purple-400 bg-clip-text text-transparent'
                      : 'text-white'
                  }`}
                  style={{ animationDelay: item.delay }}
                >
                  {item.char}
                </span>
              ))}
            </h1>
            <p className="togo-splash-tagline mt-3 text-xs sm:text-sm font-semibold uppercase text-purple-200/85 text-center sm:text-left">
              Connect · Share · Move Together
            </p>
          </div>
        </div>

        {/* Sleek Animated Progress Ribbon */}
        <div className="mt-10 w-48 sm:w-56 h-1 rounded-full bg-white/10 overflow-hidden backdrop-blur-sm">
          <div className="togo-splash-progress h-full w-full rounded-full bg-gradient-to-r from-rose-500 via-purple-500 to-violet-300" />
        </div>
      </div>
    </div>
  );
}
