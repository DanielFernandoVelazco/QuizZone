interface Achievement {
  id: string;
  code: string;
  name: string;
  description: string;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'MYTHIC' | 'LEGENDARY';
  level: number;
  ap: number;
  category: string;
  icon: string;
  state: 'LOCKED' | 'IN_PROGRESS' | 'UNLOCKED';
  progress: number;
  target: number;
  isFeatured: boolean;
  unlockedAt: string | null;
  earnedByPercent: number;
  rewards: {
    xp: number;
    coins: number;
    title?: string;
    frame?: string;
  };
}

const RARITY_STYLES = {
  COMMON: {
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    glow: 'shadow-[0_0_16px_rgba(16,185,129,0.25)]',
    emblem: 'text-emerald-400',
    label: 'Común',
  },
  RARE: {
    border: 'border-secondary/40',
    bg: 'bg-secondary/10',
    text: 'text-secondary',
    glow: 'shadow-[0_0_16px_rgba(195,192,255,0.35)]',
    emblem: 'text-secondary-fixed-dim',
    label: 'Raro',
  },
  EPIC: {
    border: 'border-primary/40',
    bg: 'bg-primary/10',
    text: 'text-primary',
    glow: 'shadow-[0_0_20px_rgba(192,193,255,0.45)]',
    emblem: 'text-primary',
    label: 'Épico',
  },
  MYTHIC: {
    border: 'border-tertiary/50',
    bg: 'bg-tertiary/15',
    text: 'text-tertiary',
    glow: 'shadow-[0_0_20px_rgba(255,185,95,0.45)]',
    emblem: 'text-tertiary',
    label: 'Mítico',
  },
  LEGENDARY: {
    border: 'border-amber-400/60',
    bg: 'bg-gradient-to-br from-amber-500/20 to-amber-300/10',
    text: 'text-amber-400',
    glow: 'shadow-[0_0_24px_rgba(251,191,36,0.5)]',
    emblem: 'text-amber-400',
    label: 'Legendario',
  },
} as const;

export function AchievementCard({ achievement }: { achievement: Achievement }) {
  const style = RARITY_STYLES[achievement.rarity];
  const isLocked = achievement.state === 'LOCKED';
  const isUnlocked = achievement.state === 'UNLOCKED';
  const progressPercent =
    achievement.target > 0
      ? Math.min(100, (achievement.progress / achievement.target) * 100)
      : 0;

  return (
    <div
      className={`relative flex flex-col justify-between rounded-2xl bg-surface-container-low p-space-md shadow-lg transition-transform duration-200 hover:-translate-y-1 hover:shadow-2xl overflow-hidden ${isLocked ? 'opacity-75' : ''}`}
    >
      <div className="flex flex-col gap-space-sm relative z-10">
        {/* Header: emblem + rarity badge */}
        <div className="flex items-start justify-between gap-space-sm">
          <div
            className={`relative w-16 h-16 rounded-2xl bg-surface-container-highest flex items-center justify-center shrink-0 ${style.glow} ${isLocked ? 'grayscale' : ''}`}
          >
            <div
              className={`absolute inset-0.5 rounded-xl ${style.bg}`}
              aria-hidden
            />
            <span
              className={`material-symbols-outlined text-3xl relative z-10 ${style.emblem}`}
            >
              {achievement.icon}
            </span>
            {isLocked && (
              <div className="absolute inset-0 bg-surface-container-lowest/70 backdrop-blur-[2px] rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl text-outline">
                  lock
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-end">
            <span
              className={`px-2.5 py-0.5 rounded-full bg-surface-container-high font-label-sm text-label-sm font-bold ${style.text}`}
            >
              {style.label} • Nv {achievement.level}
            </span>
            <span className="font-caption text-caption text-outline font-bold mt-1">
              +{achievement.ap} AP
            </span>
          </div>
        </div>

        {/* Title + description */}
        <div className="flex flex-col gap-1">
          <h4 className="font-headline-sm text-headline-sm text-on-surface">
            {achievement.name}
          </h4>
          <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
            {achievement.description}
          </p>
        </div>
      </div>

      {/* Progress / reward */}
      <div className="flex flex-col gap-space-xs mt-space-md pt-space-xs relative z-10">
        {isUnlocked && (
          <div className="flex items-center justify-between text-caption">
            <span className="flex items-center gap-1 text-primary font-semibold">
              <span className="material-symbols-outlined text-sm">
                check_circle
              </span>
              Desbloqueado
            </span>
            <span className="text-outline">
              {achievement.unlockedAt
                ? new Date(achievement.unlockedAt).toLocaleDateString('es', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : ''}
            </span>
          </div>
        )}

        {!isUnlocked && (
          <>
            <div className="flex items-center justify-between font-caption text-caption">
              <span className="text-on-surface-variant">Progreso</span>
              <span className={`${style.text} font-bold`}>
                {achievement.progress} / {achievement.target}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className={`h-full rounded-full ${style.emblem.replace('text-', 'bg-')}`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="font-caption text-caption text-outline">
              {achievement.earnedByPercent}% de jugadores lo tiene
            </span>
          </>
        )}

        {isUnlocked && (
          <div className="flex items-center gap-1.5 text-label-sm text-on-surface bg-surface-container px-2.5 py-1.5 rounded-lg">
            <span className="material-symbols-outlined text-base text-tertiary">
              bolt
            </span>
            <span className="truncate">
              +{achievement.rewards.xp} XP • +{achievement.rewards.coins} coins
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
