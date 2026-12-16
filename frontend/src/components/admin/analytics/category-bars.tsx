interface CategoryStat {
  categorySlug: string;
  categoryName: string;
  categoryIcon: string;
  accuracy: number;
  attempts: number;
}

const COLOR_BY_ACCURACY = (acc: number) => {
  if (acc >= 85) return 'bg-primary';
  if (acc >= 70) return 'bg-secondary';
  if (acc >= 55) return 'bg-tertiary';
  return 'bg-error';
};

export function CategoryBars({ data }: { data: CategoryStat[] }) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-low p-space-xl text-center">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">
          bar_chart
        </span>
        <p className="text-body-md text-on-surface-variant">
          Aún no hay datos de categorías. Juega algunos quizzes para ver
          estadísticas.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-surface-container-low p-space-lg flex flex-col gap-space-lg shadow-xl">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-primary text-xl">
          bar_chart
        </span>
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
          Tasa de Acierto por Categoría
        </h2>
      </div>

      <div className="flex flex-col gap-space-md">
        {data.map((cat) => (
          <div key={cat.categorySlug} className="flex flex-col gap-1">
            <div className="flex justify-between font-label-md text-label-md">
              <span className="text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-primary">
                  {cat.categoryIcon}
                </span>
                {cat.categoryName}
              </span>
              <span
                className={`font-bold ${
                  cat.accuracy >= 85
                    ? 'text-primary'
                    : cat.accuracy >= 70
                      ? 'text-secondary'
                      : cat.accuracy >= 55
                        ? 'text-tertiary'
                        : 'text-error'
                }`}
              >
                {cat.accuracy.toFixed(1)}%{' '}
                <span className="text-outline font-normal text-caption">
                  acierto
                </span>
              </span>
            </div>
            <div className="w-full bg-surface-container-highest h-3 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${COLOR_BY_ACCURACY(cat.accuracy)}`}
                style={{ width: `${cat.accuracy}%` }}
              />
            </div>
            <div className="flex justify-between font-caption text-caption text-outline">
              <span>{cat.attempts} intentos</span>
              <span
                className={
                  cat.accuracy >= 85
                    ? 'text-primary'
                    : cat.accuracy >= 70
                      ? 'text-secondary'
                      : cat.accuracy >= 55
                        ? 'text-tertiary'
                        : 'text-error'
                }
              >
                {cat.accuracy >= 85
                  ? 'Dominio óptimo'
                  : cat.accuracy >= 70
                    ? 'Balanceada'
                    : cat.accuracy >= 55
                      ? 'Requiere refuerzo'
                      : 'Crítica'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
