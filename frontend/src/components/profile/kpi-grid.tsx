interface KpiGridProps {
  kpis: {
    quizzesCompleted: number;
    quizzesStarted: number;
    accuracyAvg: number;
    avgTimePerQuestion: number;
    totalXp: number;
    pulseCoins: number;
    categoriesPlayed: number;
    totalCorrectAnswers: number;
  };
}

export function KpiGrid({ kpis }: KpiGridProps) {
  const completionRate =
    kpis.quizzesStarted > 0
      ? Math.round((kpis.quizzesCompleted / kpis.quizzesStarted) * 100)
      : 0;

  const items = [
    {
      label: 'Quizzes Completados',
      value: String(kpis.quizzesCompleted),
      icon: 'task_alt',
      color: 'text-primary',
      sub: `${completionRate}% tasa finalización`,
    },
    {
      label: 'Precisión Promedio',
      value: `${kpis.accuracyAvg.toFixed(1)}%`,
      icon: 'target',
      color: 'text-tertiary',
      sub: 'En todos los quizzes',
    },
    {
      label: 'Tiempo / Pregunta',
      value: `${kpis.avgTimePerQuestion.toFixed(1)}s`,
      icon: 'timer',
      color: 'text-primary',
      sub: 'Media de respuesta',
    },
    {
      label: 'Categorías Jugadas',
      value: String(kpis.categoriesPlayed),
      icon: 'category',
      color: 'text-tertiary',
      sub: `${kpis.totalCorrectAnswers} respuestas correctas`,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
      {items.map((item) => (
        <div
          key={item.label}
          className="relative p-space-lg rounded-2xl bg-surface-container-high shadow-xl overflow-hidden flex flex-col justify-between group hover:scale-[1.02] transition-transform"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="font-caption text-caption text-outline uppercase font-bold tracking-wider">
                {item.label}
              </p>
              <p className="text-headline-xl text-on-surface font-extrabold mt-1">
                {item.value}
              </p>
            </div>
            <div
              className={`w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center shadow-inner ${item.color}`}
            >
              <span className="material-symbols-outlined text-2xl">
                {item.icon}
              </span>
            </div>
          </div>
          <div className="mt-space-md">
            <span className="font-caption text-caption text-outline">
              {item.sub}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
