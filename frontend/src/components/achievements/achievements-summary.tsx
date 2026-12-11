interface Summary {
  total: number;
  unlocked: number;
  inProgress: number;
  locked: number;
  totalAp: number;
  byRarity: {
    MYTHIC: number;
    LEGENDARY: number;
    EPIC: number;
    RARE: number;
    COMMON: number;
  };
}

export function AchievementsSummary({ summary }: { summary: Summary }) {
  const unlockedPercent =
    summary.total > 0 ? Math.round((summary.unlocked / summary.total) * 100) : 0;

  return (
    <div className="w-full rounded-2xl bg-surface-container-low p-space-lg shadow-xl overflow-hidden">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-space-lg">
        <div className="flex-1 w-full flex flex-col gap-space-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-space-xs">
              <span className="text-headline-lg text-headline-lg text-on-surface">
                {summary.unlocked}
              </span>
              <span className="text-body-md text-body-md text-on-surface-variant">
                de {summary.total} desbloqueados
              </span>
              <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm font-bold ml-1">
                {unlockedPercent}%
              </span>
            </div>
            <div className="flex items-center gap-1 font-label-md text-label-md text-tertiary">
              <span className="material-symbols-outlined text-base">stars</span>
              <span className="font-bold text-on-surface">
                {summary.totalAp}
              </span>
              <span className="text-outline">AP acumulados</span>
            </div>
          </div>

          <div className="w-full h-3.5 bg-surface-container-lowest rounded-full overflow-hidden p-0.5 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-primary-container to-tertiary shadow-[0_0_18px_rgba(192,193,255,0.6)] transition-all duration-700 ease-out"
              style={{ width: `${unlockedPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-caption text-outline">
            <span>
              En progreso: <strong className="text-primary">{summary.inProgress}</strong>
            </span>
            <span>
              Bloqueados: <strong className="text-on-surface-variant">{summary.locked}</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-space-sm w-full lg:w-auto shrink-0">
          <div className="bg-surface-container p-3 rounded-xl flex flex-col items-center justify-center min-w-[5.5rem] text-center shadow-sm">
            <span className="text-tertiary font-headline-sm text-headline-sm">
              {summary.byRarity.MYTHIC + summary.byRarity.LEGENDARY}
            </span>
            <span className="font-caption text-caption text-outline">
              Míticos+
            </span>
          </div>
          <div className="bg-surface-container p-3 rounded-xl flex flex-col items-center justify-center min-w-[5.5rem] text-center shadow-sm">
            <span className="text-primary font-headline-sm text-headline-sm">
              {summary.byRarity.EPIC}
            </span>
            <span className="font-caption text-caption text-outline">Épicos</span>
          </div>
          <div className="bg-surface-container p-3 rounded-xl flex flex-col items-center justify-center min-w-[5.5rem] text-center shadow-sm">
            <span className="text-secondary font-headline-sm text-headline-sm">
              {summary.byRarity.RARE + summary.byRarity.COMMON}
            </span>
            <span className="font-caption text-caption text-outline">
              Comunes
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
