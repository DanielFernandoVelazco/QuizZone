import { LeaderboardTable } from '@/components/ranking/leaderboard-table';
import { MyPositionBar } from '@/components/ranking/my-position-bar';
import { Podium } from '@/components/ranking/podium';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface SearchParams {
  page?: string;
}

async function fetchRanking(page: number) {
  try {
    const res = await fetch(
      `${API_URL}/ranking?page=${page}&pageSize=50`,
      { cache: 'no-store' },
    );
    if (!res.ok) {
      return { data: [], meta: { page: 1, totalPages: 1, total: 0 } };
    }
    return await res.json();
  } catch {
    return { data: [], meta: { page: 1, totalPages: 1, total: 0 } };
  }
}

export default async function RankingPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const page = Math.max(1, Number(searchParams.page ?? '1'));
  const ranking = await fetchRanking(page);

  return (
    <div className="flex flex-col w-full">
      {/* Hero */}
      <section className="relative w-full overflow-hidden px-margin py-space-xl">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-primary-container/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-20 right-10 w-96 h-96 bg-tertiary/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto flex flex-col gap-space-lg">
          <div className="flex items-center gap-space-sm">
            <span className="px-3 py-1 rounded-full bg-primary-container/20 text-primary font-label-sm text-label-sm uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_16px_rgba(128,131,255,0.35)]">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
              Temporada 4
            </span>
            <span className="text-on-surface-variant font-label-sm text-label-sm">
              Tabla de Clasificación Global
            </span>
          </div>

          <h1 className="text-headline-xl-mobile md:text-headline-xl font-extrabold tracking-tight text-on-surface">
            Tabla de Clasificación{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Global
            </span>
          </h1>
          <p className="text-body-lg text-on-surface-variant max-w-2xl">
            Compite con los intelectos más rápidos del planeta. Cada segundo
            cuenta, cada racha multiplica tu gloria en el ranking oficial.
          </p>

          <div className="flex items-center gap-space-md text-body-sm text-on-surface-variant">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-base text-primary">
                group
              </span>
              {ranking.meta?.total ?? 0} jugadores clasificados
            </span>
          </div>
        </div>
      </section>

            {/* Podium — se muestra siempre que haya al menos 1 jugador */}
      {page === 1 && ranking.data.length > 0 && (
        <section className="w-full px-margin pb-space-lg">
          <div className="max-w-7xl mx-auto">
            <Podium entries={ranking.data.slice(0, 3)} />
          </div>
        </section>
      )}

      {/* My position (sticky) */}
      <section className="w-full px-margin pb-space-lg">
        <div className="max-w-7xl mx-auto">
          <MyPositionBar />
        </div>
      </section>

      {/* Table — solo se muestra si hay jugadores fuera del top 3 */}
      {ranking.data.length > 3 && (
        <section className="w-full px-margin pb-space-xl">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-md text-on-surface font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  leaderboard
                </span>
                Corredores Principales
              </h2>
            </div>

            <LeaderboardTable
              entries={ranking.data}
              total={ranking.meta?.total ?? 0}
              page={page}
              totalPages={ranking.meta?.totalPages ?? 1}
            />
          </div>
        </section>
      )}
    </div>
  );
}
