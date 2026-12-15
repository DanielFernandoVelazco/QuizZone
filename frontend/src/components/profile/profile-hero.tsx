import Link from 'next/link';

interface ProfileHeroProps {
  user: {
    displayName: string;
    username: string;
    bio: string | null;
    avatarUrl: string | null;
    createdAt: string;
  };
  stats: {
    level: number;
    totalXp: number;
    currentLevelXp: number;
    xpToNextLevel: number;
    rankTitle: string;
    pulseCoins: number;
  } | null;
  isOwnProfile?: boolean;
  position?: number | null;
}

export function ProfileHero({
  user,
  stats,
  isOwnProfile = true,
  position,
}: ProfileHeroProps) {
  const memberSince = new Date(user.createdAt).toLocaleDateString('es', {
    month: 'long',
    year: 'numeric',
  });

  const initial = user.displayName.charAt(0).toUpperCase();
  const progressPercent = stats
    ? Math.round((stats.currentLevelXp / stats.xpToNextLevel) * 100)
    : 0;

  return (
    <section className="relative w-full overflow-hidden bg-surface-container-lowest pb-space-lg">
      <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-primary-container/20 blur-3xl pointer-events-none" />
      <div className="absolute -top-12 right-10 w-80 h-80 rounded-full bg-tertiary-container/15 blur-3xl pointer-events-none" />

      {/* Banner */}
      <div className="relative w-full h-40 md:h-56 bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-low overflow-hidden">
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(ellipse_at_center,rgba(128,131,255,0.3),transparent_70%)]" />
        <div className="absolute top-4 right-margin hidden md:flex items-center gap-space-sm bg-surface-container/80 backdrop-blur-md px-4 py-1.5 rounded-full shadow-lg">
          <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
          <span className="font-label-sm text-label-sm text-on-surface uppercase tracking-wider">
            Servidor Activo
          </span>
        </div>
      </div>

      <div className="px-margin -mt-20 md:-mt-24 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-space-lg">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-primary to-tertiary opacity-75 blur-md" />
              <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-2xl bg-surface-container-highest p-1 overflow-hidden shadow-2xl">
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <div className="w-full h-full rounded-xl bg-gradient-to-br from-primary-container to-secondary-container flex items-center justify-center text-white font-extrabold text-5xl md:text-6xl">
                    {initial}
                  </div>
                )}
              </div>
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-primary shadow-[0_0_8px_#c0c1ff]" />
              </span>
            </div>

            {/* Name + badges */}
            <div className="flex flex-col gap-space-xs">
              <div className="flex flex-wrap items-center gap-space-sm">
                <h1 className="text-headline-lg text-on-surface font-extrabold tracking-tight">
                  {user.displayName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                  @{user.username}
                </span>
              </div>
              {user.bio && (
                <p className="text-body-sm text-on-surface-variant max-w-md">
                  {user.bio}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-space-md gap-y-1 text-on-surface-variant font-body-sm text-body-sm">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-base text-outline">
                    calendar_month
                  </span>
                  Miembro desde {memberSince}
                </span>
              </div>
            </div>
          </div>

          {/* CTA */}
                    <div className="flex items-center gap-space-sm shrink-0">
            {isOwnProfile ? (
              <Link
                href="/configuracion"
                className="flex items-center gap-space-xs px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all shadow-[0_0_20px_-3px_rgba(99,102,241,0.45)]"
              >
                <span className="material-symbols-outlined text-lg">
                  edit
                </span>
                <span>Editar Perfil</span>
              </Link>
            ) : position ? (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface shadow-md">
                <span className="material-symbols-outlined text-tertiary">
                  leaderboard
                </span>
                <span className="font-label-md text-label-md">
                  #{position} global
                </span>
              </div>
            ) : null}
          </div>          
        </div>

        {/* Level capsule */}
        {stats && (
          <div className="mt-space-lg p-space-md rounded-2xl bg-surface-container-low shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md mb-space-sm">
              <div className="flex items-center gap-space-md">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-container to-secondary-container flex items-center justify-center font-headline-sm text-white font-extrabold shadow-md">
                  {stats.level}
                </div>
                <div>
                  <p className="font-label-lg text-label-lg text-on-surface font-bold">
                    Nivel {stats.level} · {stats.rankTitle}
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Próximo objetivo: Nivel {stats.level + 1}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-space-lg">
                <div className="flex items-center gap-2 bg-surface-container px-3.5 py-1.5 rounded-xl">
                  <span className="material-symbols-outlined text-tertiary">
                    monetization_on
                  </span>
                  <div>
                    <p className="font-caption text-caption text-outline uppercase font-semibold leading-none">
                      Pulse Coins
                    </p>
                    <p className="font-label-lg text-label-lg text-tertiary font-bold leading-tight">
                      {stats.pulseCoins.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-surface-container px-3.5 py-1.5 rounded-xl">
                  <span className="material-symbols-outlined text-primary">
                    bolt
                  </span>
                  <div>
                    <p className="font-caption text-caption text-outline uppercase font-semibold leading-none">
                      Progreso XP
                    </p>
                    <p className="font-label-lg text-label-lg text-on-surface font-bold leading-tight">
                      {stats.currentLevelXp.toLocaleString()}{' '}
                      <span className="text-outline font-normal">
                        / {stats.xpToNextLevel.toLocaleString()}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full bg-surface-container-highest h-3 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-secondary-container via-primary-container to-primary rounded-full transition-all duration-1000 shadow-[0_0_12px_rgba(192,193,255,0.6)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between items-center mt-1.5 font-caption text-caption text-outline">
              <span>{progressPercent}% completado</span>
              <span>
                Faltan{' '}
                {(stats.xpToNextLevel - stats.currentLevelXp).toLocaleString()}{' '}
                XP para subir
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
