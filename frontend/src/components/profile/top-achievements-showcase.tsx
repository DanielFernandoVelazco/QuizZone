interface Achievement {
  code: string;
  name: string;
  description: string;
  rarity: string;
  icon: string;
  ap: number;
  unlockedAt: string | null;
}

const RARITY_STYLES: Record<
  string,
  { text: string; bg: string; border: string }
> = {
  LEGENDARY: {
    text: 'text-amber-400',
    bg: 'bg-gradient-to-br from-amber-500/20 to-amber-300/10',
    border: 'border-amber-400/40',
  },
  MYTHIC: {
    text: 'text-tertiary',
    bg: 'bg-tertiary/15',
    border: 'border-tertiary/40',
  },
  EPIC: {
    text: 'text-primary',
    bg: 'bg-primary/10',
    border: 'border-primary/40',
  },
  RARE: {
    text: 'text-secondary',
    bg: 'bg-secondary/10',
    border: 'border-secondary/40',
  },
  COMMON: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
  },
};

export function TopAchievementsShowcase({
  achievements,
}: {
  achievements: Achievement[];
}) {
  if (achievements.length === 0) {
    return (
      <div className="w-full rounded-2xl bg-surface-container-low p-space-lg shadow-md text-center">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">
          workspace_premium
        </span>
        <p className="text-body-sm text-on-surface-variant">
          Este usuario aún no ha desbloqueado achievements.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl bg-surface-container-low p-space-lg shadow-lg">
      <div className="flex items-center gap-2 mb-space-md">
        <span className="material-symbols-outlined text-tertiary text-2xl">
          workspace_premium
        </span>
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
          Logros Destacados
        </h2>
        <span className="ml-auto font-caption text-caption text-outline">
          {achievements.length} desbloqueados
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-space-sm">
        {achievements.map((a) => {
          const style = RARITY_STYLES[a.rarity] ?? RARITY_STYLES.COMMON;
          return (
            <div
              key={a.code}
              className={`p-space-sm rounded-xl border ${style.border} ${style.bg} flex items-center gap-3`}
            >
              <div
                className={`w-12 h-12 rounded-xl bg-surface-container-highest flex items-center justify-center shrink-0 ${style.text}`}
              >
                <span className="material-symbols-outlined text-2xl">
                  {a.icon}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className={`font-label-sm text-label-sm uppercase font-bold ${style.text}`}
                >
                  {a.rarity}
                </div>
                <div className="font-label-md text-on-surface font-bold truncate">
                  {a.name}
                </div>
                <div className="font-caption text-caption text-outline truncate">
                  +{a.ap} AP
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
