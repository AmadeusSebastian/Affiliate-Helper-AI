/**
 * Top navigation bar with brand identity.
 */
export default function Header() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-[var(--color-surface-0)]/80 border-b border-white/5">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--color-brand-500)] to-[var(--color-accent-cyan)] flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-[var(--color-brand-500)]/20">
            AI
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight leading-none">
              Affiliate Helper AI
            </h1>
            <p className="text-[11px] text-white/40 font-medium">
              Tool for helping affiliates making their product review videos!
            </p>
          </div>
        </div>

        {/* Status pill */}
        <div className="flex items-center gap-2 text-xs text-white/50 bg-white/5 rounded-full px-3 py-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-accent-emerald)] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--color-accent-emerald)]"></span>
          </span>
          Online
        </div>
      </div>
    </header>
  );
}
