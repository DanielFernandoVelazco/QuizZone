import Link from 'next/link';

interface Entry {
  position: number;
  user: {
    username: string;
    displayName: string;
  };
  level: number;
  totalXp: number;
  accuracyAvg: number;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function LeaderboardPreview({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) return null;

  return (
    <section className="w-full px-margin py-space-xl">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-space-sm mb-space-lg">
          <div>
            <div className="font-label-sm text-label-sm text-tertiary uppercase tracking-widest mb-1 font-bold">
              Salón de la Fama
            </div>
            <h2 className="text-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
              Top Jugadores Global
            </h2>
          </div>
          <Link
            href="/ranking"
            className="font-label-md text-label-md text-primary hover:text-primary-container flex items-center gap-1 group"
          >
            <span>Ver ranking completo</span>
            <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="bg-surface-container rounded-3xl p-space-md sm:p-space-lg shadow-xl flex flex-col gap-space-xs">
          {entries.map((entry, idx) => {
            const isTop3 = idx < 3;
            return (
              <div
                key={entry.user.username}
                className={`flex items-center justify-between p-4 rounded-2xl transition-colors ${
                  idx === 0
                    ? 'bg-gradient-to-r from-surface-container-high via-surface-container-high/90 to-surface-container shadow-[0_0_24px_-4px_rgba(245,158,11,0.25)]'
                    : 'bg-surface-container-high/60 hover:bg-surface-container-high'
                }`}
              >
                <div className="flex items-center gap-space-md min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                      idx === 0
                        ? 'bg-tertiary/20 text-tertiary text-2xl'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    {isTop3 ? MEDALS[idx] : entry.position}
                  </div>
                  <div className="min-w-0">
                    <div className="font-label-lg text-label-lg text-on-surface truncate font-semibold">
                      {entry.user.displayName}
                    </div>
                    <div className="font-body-sm text-body-sm text-on-surface-variant">
                      Nivel {entry.level} • {entry.accuracyAvg.toFixed(1)}% aciertos
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 pl-4">
                  <div
                    className={`text-headline-sm font-bold ${
                      idx === 0 ? 'text-tertiary' : 'text-on-surface'
                    }`}
                  >
                    {entry.totalXp.toLocaleString()} XP
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
