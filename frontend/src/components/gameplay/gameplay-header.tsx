'use client';

import Link from 'next/link';

export function GameplayHeader() {
  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest/90 backdrop-blur-xl border-b border-surface-container-high/60 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
      <div className="h-16 w-full px-margin flex items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-md">
          <Link href="/" className="flex items-center gap-space-xs group">
            <span className="font-headline-sm font-bold tracking-tight text-on-surface group-hover:scale-[1.02] transition-transform">
              Quiz<span className="text-primary">Pulse</span>
            </span>
          </Link>
          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-primary-container/20 text-primary font-label-sm text-label-sm border border-primary/30 uppercase tracking-wider">
            Live Battle
          </span>
        </div>
        <Link
          href="/quizzes"
          title="Salir del Quiz"
          className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined block text-xl">
            close
          </span>
        </Link>
      </div>
    </header>
  );
}
