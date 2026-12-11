import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AchievementCard } from '@/components/achievements/achievement-card';
import { AchievementsFilters } from '@/components/achievements/achievements-filters';
import { AchievementsSummary } from '@/components/achievements/achievements-summary';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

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
  rewards: { xp: number; coins: number; title?: string; frame?: string };
}

interface SearchParams {
  category?: string;
  state?: string;
}

async function fetchAchievements(cookieHeader: string) {
  try {
    const [listRes, summaryRes] = await Promise.all([
      fetch(`${API_URL}/achievements`, {
        headers: { cookie: cookieHeader },
        cache: 'no-store',
      }),
      fetch(`${API_URL}/achievements/summary`, {
        headers: { cookie: cookieHeader },
        cache: 'no-store',
      }),
    ]);

    if (listRes.status === 401 || summaryRes.status === 401) return null;
    if (!listRes.ok || !summaryRes.ok) return null;

    return {
      achievements: (await listRes.json()) as Achievement[],
      summary: await summaryRes.json(),
    };
  } catch {
    return null;
  }
}

function filterAchievements(
  achievements: Achievement[],
  params: SearchParams,
): Achievement[] {
  return achievements.filter((a) => {
    if (params.category && a.category !== params.category) return false;
    if (params.state && a.state !== params.state) return false;
    return true;
  });
}

export default async function LogrosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const cookieStore = cookies();
  const cookieHeader = cookieStore.toString();
  const data = await fetchAchievements(cookieHeader);

  if (!data) {
    redirect('/login?next=/logros');
  }

  const filtered = filterAchievements(data.achievements, searchParams);

  return (
    <div className="flex flex-col w-full">
      {/* Hero */}
      <section className="relative w-full overflow-hidden px-margin py-space-lg flex flex-col gap-space-xl">
        <div className="absolute -top-40 -left-20 w-96 h-96 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />
        <div className="absolute top-1/4 right-0 w-[30rem] h-[30rem] rounded-full bg-tertiary-container/15 blur-[120px] pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-space-md">
          <div className="max-w-3xl flex flex-col gap-space-xs">
            <div className="flex items-center gap-space-xs">
              <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <span className="material-symbols-outlined text-sm">
                  military_tech
                </span>
                Vitrina de Trofeos
              </span>
              <span className="text-outline text-body-sm">•</span>
              <span className="text-on-surface-variant font-label-sm text-label-sm">
                Temporada 4 Activa
              </span>
            </div>
            <h2 className="text-headline-xl-mobile md:text-headline-xl text-on-surface tracking-tight">
              Logros &amp; Insignias
            </h2>
            <p className="text-body-lg text-on-surface-variant">
              Desbloquea medallas de maestría técnica, supera desafíos
              legendarios y exhibe tu vitrina de trofeos ante la comunidad.
            </p>
          </div>
        </div>

        {/* Summary */}
        <div className="relative z-10">
          <AchievementsSummary summary={data.summary} />
        </div>

        {/* Filters */}
        <div className="relative z-10">
          <AchievementsFilters />
        </div>
      </section>

      {/* Grid */}
      <section className="w-full px-margin pb-space-xl">
        <div className="max-w-7xl mx-auto">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-surface-container-low rounded-3xl">
              <span className="material-symbols-outlined text-6xl text-outline mb-3">
                search_off
              </span>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                No hay logros con esos filtros
              </h3>
              <p className="text-body-sm text-on-surface-variant max-w-md mt-1">
                Prueba con otra categoría o estado.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
              {filtered.map((a) => (
                <AchievementCard key={a.id} achievement={a} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
