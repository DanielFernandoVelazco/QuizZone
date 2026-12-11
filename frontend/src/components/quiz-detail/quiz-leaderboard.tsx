interface LeaderboardEntry {
  position: number;
  user: { displayName: string; username: string };
  totalXp: number;
  accuracyAvg: number;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function QuizLeaderboard({
  entries,
  quizTitle,
}: {
  entries: LeaderboardEntry[];
  quizTitle: string;
}) {
  return (
    <div className="w-full rounded-2xl bg-surface-container p-space-md sm:p-space-lg shadow-md flex flex-col gap-space-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-space-xs">
          <span className="material-symbols-outlined text-tertiary">
            leaderboard
          </span>
          <h3 className="font-headline-sm text-headline-sm text-on-surface">
            Top Jugadores Global
          </h3>
        </div>
      </div>

      <div className="p-space-sm rounded-xl bg-surface-container-high flex items-center justify-between">
        <div>
          <span className="font-caption text-caption text-outline uppercase tracking-wider">
            Precisión Top Global
          </span>
          <div className="font-headline-sm text-headline-sm text-tertiary">
            {entries.length > 0
              ? `${entries[0].accuracyAvg.toFixed(1)}%`
              : '—'}
          </div>
        </div>
        <div className="text-right">
          <span className="font-caption text-caption text-outline uppercase tracking-wider">
            Jugadores Rankeados
          </span>
          <div className="font-headline-sm text-headline-sm text-on-surface">
            {entries.length}
          </div>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-space-md">
          <p className="font-body-sm text-body-sm text-outline">
            Aún nadie ha jugado este quiz. ¡Sé el primero!
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-space-xs">
          {entries.slice(0, 5).map((e, idx) => (
            <div
              key={e.user.username}
              className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest transition-colors"
            >
              <div className="flex items-center gap-space-xs min-w-0">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold font-label-sm shrink-0 ${
                    idx === 0
                      ? 'bg-tertiary-container/50 text-tertiary'
                      : idx < 3
                        ? 'bg-surface-bright text-on-surface-variant'
                        : 'bg-surface-container text-outline'
                  }`}
                >
                  {idx < 3 ? MEDALS[idx] : e.position}
                </div>
                <div className="min-w-0">
                  <div className="font-label-md text-label-md text-on-surface truncate">
                    {e.user.displayName}
                  </div>
                  <div className="font-caption text-caption text-outline">
                    {e.accuracyAvg.toFixed(1)}% aciertos
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-label-md text-label-md text-primary font-bold">
                  {e.totalXp.toLocaleString()} XP
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="font-caption text-caption text-center text-outline pt-space-xs">
        Ranking global del quiz &quot;{quizTitle.slice(0, 30)}...&quot;
      </p>
    </div>
  );
}
