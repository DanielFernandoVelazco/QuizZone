interface CategoryMastery {
  categorySlug: string;
  categoryName: string;
  accuracy: number;
  masteryLevel: string;
  attempts: number;
}

const MASTERY_COLORS: Record<string, string> = {
  Maestro: 'bg-primary',
  Avanzado: 'bg-secondary-container',
  Intermedio: 'bg-primary-container',
  Principiante: 'bg-tertiary',
};

export function MasteryBars({ categories }: { categories: CategoryMastery[] }) {
  if (categories.length === 0) {
    return (
      <p className="text-body-sm text-outline py-space-md text-center">
        Juega quizzes para ver tu maestría por categoría.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-space-sm mt-space-md">
      {categories.map((cat) => (
        <div key={cat.categorySlug}>
          <div className="flex justify-between items-center mb-1">
            <span className="font-label-sm text-label-sm text-on-surface font-bold flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${MASTERY_COLORS[cat.masteryLevel] ?? 'bg-outline'}`}
              />
              {cat.categoryName}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-caption text-caption text-on-surface-variant uppercase font-semibold">
                {cat.masteryLevel}
              </span>
              <span className="font-label-sm text-label-sm text-on-surface font-extrabold">
                {cat.accuracy.toFixed(0)}%
              </span>
            </div>
          </div>
          <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${MASTERY_COLORS[cat.masteryLevel] ?? 'bg-outline'}`}
              style={{ width: `${cat.accuracy}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
