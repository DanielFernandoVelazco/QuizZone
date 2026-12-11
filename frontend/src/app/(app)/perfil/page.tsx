import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { KpiGrid } from '@/components/profile/kpi-grid';
import { MasteryBars } from '@/components/profile/mastery-bars';
import { MatchHistory } from '@/components/profile/match-history';
import { ProfileHero } from '@/components/profile/profile-hero';
import { RadarChart } from '@/components/profile/radar-chart';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function fetchProfile(cookieHeader: string) {
  try {
    const [statsRes, kpisRes] = await Promise.all([
      fetch(`${API_URL}/me/stats`, {
        headers: { cookie: cookieHeader },
        cache: 'no-store',
      }),
      fetch(`${API_URL}/me/kpis`, {
        headers: { cookie: cookieHeader },
        cache: 'no-store',
      }),
    ]);

    if (statsRes.status === 401 || kpisRes.status === 401) return null;
    if (!statsRes.ok || !kpisRes.ok) return null;

    return {
      stats: await statsRes.json(),
      kpis: await kpisRes.json(),
    };
  } catch {
    return null;
  }
}

export default async function PerfilPage() {
  const cookieStore = cookies();
  const cookieHeader = cookieStore.toString();

  const data = await fetchProfile(cookieHeader);

  if (!data) {
    redirect('/login?next=/perfil');
  }

  const { stats, kpis } = data;

  return (
    <div className="flex flex-col w-full">
      <ProfileHero user={stats.user} stats={stats.stats} />

      <section className="w-full px-margin py-space-lg">
        <div className="max-w-7xl mx-auto">
          <KpiGrid kpis={kpis} />
        </div>
      </section>

      <section className="w-full px-margin py-space-lg">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* Dominio temático */}
          <div className="lg:col-span-5">
            <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-xl">
              <div className="flex items-center justify-between mb-space-md">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    Dominio Temático
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Índice de precisión por área
                  </p>
                </div>
                <span className="material-symbols-outlined text-primary text-2xl">
                  insights
                </span>
              </div>

              <RadarChart categories={stats.categoryMastery} />
              <MasteryBars categories={stats.categoryMastery} />
            </div>
          </div>

          {/* Historial */}
          <div className="lg:col-span-7">
            <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-xl h-full flex flex-col">
              <div className="flex items-center justify-between mb-space-md">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary">
                    history
                  </span>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    Historial de Partidas
                  </h2>
                </div>
                <span className="font-caption text-caption text-outline">
                  Últimas {stats.recentMatches.length}
                </span>
              </div>

              <MatchHistory matches={stats.recentMatches} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
