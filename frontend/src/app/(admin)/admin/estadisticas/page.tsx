import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { KpiCards } from '@/components/admin/analytics/kpi-cards';
import { CategoryBars } from '@/components/admin/analytics/category-bars';
import { RetentionChart } from '@/components/admin/analytics/retention-chart';
import { CriticalQuestionsTable } from '@/components/admin/analytics/critical-questions-table';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function fetchAnalytics(cookieHeader: string) {
  try {
    const [overviewRes, categoriesRes, retentionRes, criticalRes] =
      await Promise.all([
        fetch(`${API_URL}/admin/analytics/overview`, {
          headers: { cookie: cookieHeader },
          cache: 'no-store',
        }),
        fetch(`${API_URL}/admin/analytics/categories`, {
          headers: { cookie: cookieHeader },
          cache: 'no-store',
        }),
        fetch(`${API_URL}/admin/analytics/retention`, {
          headers: { cookie: cookieHeader },
          cache: 'no-store',
        }),
        fetch(`${API_URL}/admin/analytics/critical-questions`, {
          headers: { cookie: cookieHeader },
          cache: 'no-store',
        }),
      ]);

    if (overviewRes.status === 401 || overviewRes.status === 403) return null;

    return {
      overview: overviewRes.ok ? await overviewRes.json() : null,
      categories: categoriesRes.ok ? await categoriesRes.json() : [],
      retention: retentionRes.ok ? await retentionRes.json() : [],
      critical: criticalRes.ok ? await criticalRes.json() : [],
    };
  } catch {
    return null;
  }
}

export default async function EstadisticasPage() {
  const cookieHeader = cookies().toString();
  const data = await fetchAnalytics(cookieHeader);

  if (!data || !data.overview) {
    redirect('/login?next=/admin/estadisticas&expired=1');
  }

  return (
    <div className="w-full px-margin py-space-xl max-w-7xl mx-auto flex flex-col gap-space-xl">
      {/* Header */}
      <div className="flex flex-col gap-space-xs">
        <div className="flex items-center gap-space-xs flex-wrap">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-container/60 text-secondary font-label-sm text-label-sm tracking-wider uppercase">
            Analítica en vivo
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
          <span className="font-caption text-caption text-on-surface-variant">
            Datos actualizados al momento
          </span>
        </div>
        <h1 className="text-headline-xl-mobile md:text-headline-xl text-on-surface tracking-tight font-extrabold">
          Estadísticas &amp; Reportes de Rendimiento
        </h1>
        <p className="text-body-md text-on-surface-variant max-w-2xl">
          Analítica pedagógica de la plataforma: precisión global, retención por
          pregunta y reactivos críticos que requieren revisión.
        </p>
      </div>

      {/* KPIs */}
      <KpiCards data={data.overview} />

      {/* Grid: Categorías + Retención */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <div className="lg:col-span-7">
          <CategoryBars data={data.categories} />
        </div>
        <div className="lg:col-span-5">
          <RetentionChart data={data.retention} />
        </div>
      </div>

      {/* Tabla de críticos */}
      <CriticalQuestionsTable questions={data.critical} />
    </div>
  );
}