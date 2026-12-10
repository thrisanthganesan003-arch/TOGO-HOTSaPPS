export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3.5 text-purple-900/70 dark:text-purple-200/80">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-2 border-purple-200 dark:border-purple-900/80" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-rose-500 border-r-purple-600 animate-spin" />
        <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-rose-500/20 to-purple-600/20 animate-pulse" />
      </div>
      <span className="text-sm font-semibold tracking-wide">{label}</span>
    </div>
  );
}

export function PostSkeleton() {
  return (
    <div className="togo-card rounded-3xl p-5 space-y-4 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-purple-200/60 dark:bg-purple-900/40" />
        <div className="space-y-2 flex-1">
          <div className="h-3.5 w-36 rounded-full bg-purple-200/60 dark:bg-purple-900/40" />
          <div className="h-2.5 w-24 rounded-full bg-purple-100 dark:bg-purple-900/30" />
        </div>
      </div>
      <div className="space-y-2.5">
        <div className="h-3.5 w-full rounded-full bg-purple-200/50 dark:bg-purple-900/35" />
        <div className="h-3.5 w-4/5 rounded-full bg-purple-100 dark:bg-purple-900/25" />
      </div>
      <div className="h-44 w-full rounded-2xl bg-gradient-to-br from-rose-100/60 to-purple-100/60 dark:from-rose-950/30 dark:to-purple-950/30" />
    </div>
  );
}
