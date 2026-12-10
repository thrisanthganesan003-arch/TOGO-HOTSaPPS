import { useId } from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  animated?: boolean;
  tone?: 'auto' | 'light';
}

export function Logo({
  size = 'md',
  showTagline = false,
  animated = false,
  tone = 'auto',
}: LogoProps) {
  const uid = useId().replace(/:/g, '');

  const iconSize =
    size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl'
        : size === 'xl'
          ? 'w-14 h-14 rounded-2xl'
          : 'w-10 h-10 rounded-xl';

  const textSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-2xl'
        : size === 'xl'
          ? 'text-3xl'
          : 'text-xl';

  const wordColor =
    tone === 'light'
      ? 'text-white'
      : 'text-[#1A0B2E] dark:text-white';

  const taglineColor =
    tone === 'light'
      ? 'text-purple-200/80'
      : 'text-purple-900/60 dark:text-purple-200/65';

  return (
    <div className="inline-flex items-center gap-3 select-none group">
      {/* Custom TOGO Emblem */}
      <div
        className={`${iconSize} relative p-1.5 bg-gradient-to-br from-[#1A0B2E] via-[#2E1065] to-[#580923] shadow-lg shadow-rose-950/20 dark:shadow-purple-950/50 ring-1 ring-purple-300/25 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1`}
      >
        <svg viewBox="0 0 120 120" fill="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`${uid}-arc`} x1="16" y1="96" x2="104" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="55%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#DDD6FE" />
            </linearGradient>
            <linearGradient id={`${uid}-ring`} x1="58" y1="42" x2="96" y2="82" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>

          <circle
            cx="60"
            cy="60"
            r="41"
            stroke={`url(#${uid}-arc)`}
            strokeWidth="5"
            strokeDasharray="176 48"
            strokeLinecap="round"
            className={animated ? 'togo-splash-ring' : ''}
          />
          <path
            d="M35 43H69M52 43V81"
            stroke="#FFFFFF"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={animated ? 'togo-splash-stroke' : ''}
          />
          <circle
            cx="79"
            cy="63"
            r="14.5"
            stroke={`url(#${uid}-ring)`}
            strokeWidth="8"
            className={animated ? 'togo-splash-stroke' : ''}
          />
          <circle
            cx="96"
            cy="32"
            r="6.5"
            fill="#F43F5E"
            className={animated ? 'togo-splash-node' : ''}
          />
          <circle
            cx="25"
            cy="84"
            r="5"
            fill="#C4B5FD"
            className={animated ? 'togo-splash-node' : ''}
          />
        </svg>
      </div>

      {/* Custom Typography Wordmark */}
      <div className="leading-none">
        <div className="flex items-center gap-0.5">
          <span
            className={`${textSize} font-display font-extrabold tracking-[0.14em] ${wordColor}`}
          >
            T
            <span className="togo-gradient-text">O</span>
            G
            <span className="togo-gradient-text">O</span>
          </span>
        </div>
        {showTagline && (
          <p className={`text-[11px] font-semibold tracking-wide mt-1 ${taglineColor}`}>
            Connect. Share. Move Together.
          </p>
        )}
      </div>
    </div>
  );
}
