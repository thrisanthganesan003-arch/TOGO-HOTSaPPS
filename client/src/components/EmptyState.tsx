import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="togo-card rounded-3xl p-8 sm:p-10 text-center flex flex-col items-center animate-fade-slide-up">
      <div className="relative w-24 h-24 mb-5 rounded-3xl bg-gradient-to-br from-rose-500/10 via-purple-500/15 to-violet-500/10 dark:from-rose-500/15 dark:via-purple-600/20 dark:to-violet-900/30 flex items-center justify-center border border-purple-300/30 dark:border-purple-400/20">
        <svg viewBox="0 0 80 80" fill="none" className="w-16 h-16">
          <defs>
            <linearGradient id="emptyRing" x1="12" y1="68" x2="68" y2="12" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <circle
            cx="40"
            cy="40"
            r="28"
            stroke="url(#emptyRing)"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <circle cx="40" cy="40" r="16" stroke="#C4B5FD" strokeOpacity="0.45" strokeWidth="1.5" />
          <circle cx="25" cy="44" r="5.5" fill="#E11D48" />
          <circle cx="55" cy="29" r="5.5" fill="#7C3AED" />
          <circle cx="51" cy="54" r="4.5" fill="#C4B5FD" />
          <path
            d="M30 41.5L49.5 31.5M30 46L46.5 52.5"
            stroke="url(#emptyRing)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h3 className="text-lg font-display font-bold text-[#1A0B2E] dark:text-white">{title}</h3>
      <p className="text-sm text-purple-900/65 dark:text-purple-200/70 max-w-sm mt-1.5 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
