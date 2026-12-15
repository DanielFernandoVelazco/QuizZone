'use client';

interface ReviewQuestion {
  order: number;
  isCorrect: boolean;
}

export function ReviewMatrix({ questions }: { questions: ReviewQuestion[] }) {
  return (
    <div className="flex flex-col gap-space-md bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary">
            checklist
          </span>
          <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
            Matriz de Preguntas
          </h3>
        </div>
        <div className="flex items-center gap-3 text-caption text-outline">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-secondary-fixed/30 border border-secondary-fixed/50" />
            Correcta
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-error-container border border-error/50" />
            Incorrecta
          </span>
        </div>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 w-full">
        {questions.map((q) => {
          const isError = !q.isCorrect;
          const cellClass = isError
            ? 'bg-error-container text-on-error-container shadow-[0_0_12px_rgba(239,68,68,0.4)]'
            : 'bg-surface-container-high text-on-surface';
          const icon = isError ? 'cancel' : 'check_circle';
          const iconColor = isError
            ? 'text-on-error-container'
            : 'text-secondary-fixed';

          return (
            <a
              key={q.order}
              href={`#q-${q.order}`}
              className={`group flex flex-col items-center justify-center h-12 rounded-lg ${cellClass} hover:brightness-110 transition-all relative overflow-hidden`}
              title={`Pregunta ${q.order + 1}: ${q.isCorrect ? 'Correcta' : 'Incorrecta'}`}
            >
              <span className="font-label-sm text-label-sm font-bold">
                {String(q.order + 1).padStart(2, '0')}
              </span>
              <span className={`material-symbols-outlined text-xs ${iconColor}`}>
                {icon}
              </span>
              {isError && (
                <span className="absolute -top-1 right-1 w-2 h-2 rounded-full bg-error" />
              )}
            </a>
          );
        })}
      </div>
    </div>
  );
}
