import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface Overview {
  users: { total: number; byRole: Record<string, number> };
  quizzes: { total: number; byStatus: Record<string, number> };
  questions: { total: number };
  categories: { total: number };
  attempts: { total: number; completed: number };
  achievements: { total: number };
}

async function fetchOverview(cookieHeader: string): Promise<Overview | null> {
  try {
    const res = await fetch(`${API_URL}/admin/overview`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function AdminDashboardPage() {
  const cookieHeader = cookies().toString();
  const overview = await fetchOverview(cookieHeader);

  if (!overview) {
    redirect('/login?next=/admin');
  }

  const cards = [
    {
      label: 'Usuarios Registrados',
      value: overview.users.total.toLocaleString(),
      icon: 'group',
      color: 'text-primary',
      sub: `${overview.users.byRole.ADMIN ?? 0} admins · ${overview.users.byRole.SUPERUSER ?? 0} superusers`,
    },
    {
      label: 'Quizzes Totales',
      value: overview.quizzes.total.toLocaleString(),
      icon: 'quiz',
      color: 'text-tertiary',
      sub: `${overview.quizzes.byStatus.PUBLISHED ?? 0} publicados`,
    },
    {
      label: 'Preguntas',
      value: overview.questions.total.toLocaleString(),
      icon: 'help',
      color: 'text-secondary',
      sub: `${overview.categories.total} categorías`,
    },
    {
      label: 'Intentos de Quiz',
      value: overview.attempts.total.toLocaleString(),
      icon: 'task_alt',
      color: 'text-emerald-400',
      sub: `${overview.attempts.completed} completados`,
    },
  ];

  return (
    <div className="w-full px-margin py-space-xl max-w-7xl mx-auto flex flex-col gap-space-xl">
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-headline-xl-mobile md:text-headline-xl font-extrabold tracking-tight text-on-surface">
          Panel de Control Administrativo
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Telemetría global y resumen del sistema.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md">
        {cards.map((c) => (
          <div
            key={c.label}
            className="p-space-md rounded-2xl bg-surface-container-low shadow-md flex flex-col gap-space-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                  {c.label}
                </span>
                <div className="text-headline-xl text-on-surface tracking-tight mt-1 font-extrabold">
                  {c.value}
                </div>
              </div>
              <div
                className={`p-2.5 rounded-xl bg-surface-container ${c.color}`}
              >
                <span className="material-symbols-outlined">{c.icon}</span>
              </div>
            </div>
            <span className="font-caption text-caption text-outline">
              {c.sub}
            </span>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-space-md">
        {[
          {
            href: '/admin/quizzes',
            icon: 'quiz',
            title: 'Gestión de Quizzes',
            desc: 'Publicar, despublicar y archivar quizzes.',
          },
          {
            href: '/admin/preguntas',
            icon: 'help',
            title: 'Banco de Preguntas',
            desc: 'Revisar y moderar el contenido.',
          },
          {
            href: '/admin/usuarios',
            icon: 'group',
            title: 'Gestión de Usuarios',
            desc: 'Ver roles y cambiar permisos.',
          },
          {
            href: '/admin/estadisticas',
            icon: 'insights',
            title: 'Estadísticas & Reportes',
            desc: 'Precisión, retención y reactivos críticos.',
          },
        ].map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className="group p-space-lg rounded-2xl bg-surface-container-low hover:bg-surface-container transition-all shadow-md flex flex-col gap-space-xs"
          >
            <div className="w-12 h-12 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">
                {q.icon}
              </span>
            </div>
            <h3 className="font-headline-sm text-on-surface font-bold group-hover:text-primary transition-colors">
              {q.title}
            </h3>
            <p className="text-body-sm text-on-surface-variant">{q.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
