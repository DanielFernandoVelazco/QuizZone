import Link from 'next/link';

interface Match {
  attemptId: string;
  quiz: {
    slug: string;
    title: string;
    category: { slug: string; name: string };
  };
  status: string;
  rank: string | null;
  accuracy: number | null;
  xpEarned: number | null;
  isVictory: boolean | null;
  finishedAt: string | null;
}

const RANK_STYLES: Record<string, string> = {
  'S+': 'bg-primary/20 text-primary',
  S: 'bg-tertiary-container/30 text-tertiary',
  A: 'bg-surface-container text-on-surface',
  B: 'bg-surface-container-high text-on-surface-variant',
  C: 'bg-error-container/20 text-error',
};

export function PublicMatchHistory({ matches }: { matches: Match[] }) {
  if (matches.length === 0) {
    return (
      <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg text-center">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">
          history
        </span>
        <p className="text-body-sm text-on-surface-variant">
          Aún no hay partidas registradas.
        </p>
      </div>
    );
  }

  return (
    <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg flex flex-col gap-space-md">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">
          history
        </span>
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
          Últimas Partidas
        </h2>
        <span className="ml-auto font-caption text-caption text-outline">
          {matches.length} recientes
        </span>
      </div>

      <div className="flex flex-col gap-space-sm">
        {matches.map((m) => {
          const date = m.finishedAt
            ? new Date(m.finishedAt).toLocaleDateString('es', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })
            : '';
          const rankClass =
            RANK_STYLES[m.rank ?? 'C'] ?? 'bg-surface-container';

          return (
            <Link
              key={m.attemptId}
              href={`/quizzes/${m.quiz.slug}`}
              className="p-space-md rounded-xl bg-surface-container-high hover:bg-surface-bright transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-space-md group"
            >
              <div className="flex items-center gap-space-md min-w-0">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-headline-sm font-extrabold ${rankClass}`}
                >
                  {m.rank ?? '—'}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-surface-container text-caption font-bold uppercase">
                      {m.quiz.category.name}
                    </span>
                    <span className="font-caption text-caption text-outline">
                      {date}
                    </span>
                  </div>
                  <p className="font-label-lg text-label-lg text-on-surface font-bold truncate mt-0.5">
                    {m.quiz.title}
                  </p>
                  <div className="flex items-center gap-3 text-on-surface-variant font-body-sm text-body-sm mt-0.5">
                    <span
                      className={`flex items-center gap-1 font-bold ${m.isVictory ? 'text-tertiary' : 'text-primary'}`}
                    >
                      <span className="material-symbols-outlined text-sm">
                        {m.isVictory ? 'emoji_events' : 'bolt'}
                      </span>
                      +{(m.xpEarned ?? 0).toLocaleString()} XP
                    </span>
                    <span>{(m.accuracy ?? 0).toFixed(1)}% aciertos</span>
                  </div>
                </div>
              </div>
              <div className="shrink-0 self-start sm:self-center">
                <span className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md group-hover:bg-primary group-hover:text-on-primary transition-all">
                  Ver Quiz
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
