interface Overview {
  totalAttempts: number;
  completedAttempts: number;
  abandonedAttempts: number;
  avgTimeMs: number;
  avgAccuracy: number;
  abandonRate: number;
}

export function KpiCards({ data }: { data: Overview }) {
  const avgTimeSec = Math.round(data.avgTimeMs / 1000);
  const avgMin = Math.floor(avgTimeSec / 60);
  const avgSec = avgTimeSec % 60;
  const timeStr =
    avgMin > 0 ? `${avgMin}m ${avgSec}s` : `${avgSec}s`;

  const items = [
    {
      label: 'Tiempo Promedio / Partida',
      value: timeStr,
      icon: 'timer',
      color: 'text-primary',
      sub: `${data.completedAttempts} intentos completados`,
      progress: Math.min(100, (avgTimeSec / 600) * 100),
      progressColor: 'bg-primary',
    },
    {
      label: 'Precisión Promedio Global',
      value: `${data.avgAccuracy.toFixed(1)}%`,
      icon: 'target',
      color: 'text-tertiary',
      sub: 'En intentos completados',
      progress: data.avgAccuracy,
      progressColor: 'bg-tertiary',
    },
    {
      label: 'Tasa de Abandono',
      value: `${data.abandonRate.toFixed(1)}%`,
      icon: 'exit_to_app',
      color: 'text-error',
      sub: `${data.abandonedAttempts} abandonos`,
      progress: data.abandonRate,
      progressColor: 'bg-error',
    },
    {
      label: 'Total de Intentos',
      value: data.totalAttempts.toLocaleString(),
      icon: 'task_alt',
      color: 'text-secondary',
      sub: 'Desde el inicio',
      progress: 100,
      progressColor: 'bg-secondary',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
      {items.map((item) => (
        <div
          key={item.label}
          className="relative overflow-hidden rounded-xl bg-surface-container-low p-space-md flex flex-col justify-between gap-space-md shadow-lg group hover:bg-surface-container transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
              {item.label}
            </span>
            <div
              className={`w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center ${item.color}`}
            >
              <span className="material-symbols-outlined text-lg">
                {item.icon}
              </span>
            </div>
          </div>

          <div>
            <div className="text-headline-lg text-on-surface tracking-tight font-extrabold">
              {item.value}
            </div>
            <div className="text-caption text-caption text-outline mt-1">
              {item.sub}
            </div>
          </div>

          <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
            <div
              className={`${item.progressColor} h-full rounded-full transition-all duration-700`}
              style={{ width: `${Math.min(100, Math.max(0, item.progress))}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
