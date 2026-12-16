import Link from 'next/link';

interface CriticalQuestion {
  id: string;
  code: string;
  prompt: string;
  difficulty: string;
  category: string;
  totalAnswers: number;
  correctAnswers: number;
  accuracy: number;
}

export function CriticalQuestionsTable({
  questions,
}: {
  questions: CriticalQuestion[];
}) {
  if (questions.length === 0) {
    return (
      <div className="rounded-xl bg-surface-container-low p-space-xl text-center">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">
          rule
        </span>
        <p className="text-body-md text-on-surface-variant">
          Aún no hay suficientes respuestas para detectar preguntas críticas.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-surface-container-low p-space-lg shadow-xl flex flex-col gap-space-md">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-error/15 text-error flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl">warning</span>
        </div>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
            Reactivos Críticos
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Preguntas con menor tasa de acierto — requieren revisión.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-highest/60 text-outline font-label-sm text-label-sm uppercase tracking-wider">
              <th className="py-3 px-4 rounded-l-lg">ID &amp; Enunciado</th>
              <th className="py-3 px-4 hidden md:table-cell">Categoría</th>
              <th className="py-3 px-4 text-center">Tasa Acierto</th>
              <th className="py-3 px-4 text-center hidden sm:table-cell">
                Respuestas
              </th>
              <th className="py-3 px-4 text-right rounded-r-lg">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y-0 text-on-surface font-body-sm">
            {questions.map((q) => {
              const isRedFlag = q.accuracy < 50;
              const isYellow = q.accuracy >= 50 && q.accuracy < 70;

              return (
                <tr
                  key={q.id}
                  className="hover:bg-surface-container/60 transition-colors group"
                >
                  <td className="py-4 px-4">
                    <div className="flex items-start gap-3">
                      <span className="px-2 py-1 bg-surface-container-high text-primary font-label-sm text-label-sm rounded font-mono shrink-0">
                        {q.code}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                          {q.prompt}
                        </span>
                        <span className="font-caption text-caption text-outline">
                          {q.difficulty}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 hidden md:table-cell">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high font-caption text-caption text-on-surface-variant">
                      {q.category}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="inline-flex flex-col items-center">
                      <span
                        className={`font-label-md text-label-md font-bold ${
                          isRedFlag
                            ? 'text-error'
                            : isYellow
                              ? 'text-tertiary'
                              : 'text-on-surface'
                        }`}
                      >
                        {q.accuracy.toFixed(1)}%
                      </span>
                      <span className="font-caption text-caption text-outline">
                        {q.correctAnswers}/{q.totalAnswers}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center hidden sm:table-cell font-medium text-on-surface-variant">
                    {q.totalAnswers}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <Link
                      href={`/admin/preguntas/${q.code}/editar`}
                      className={`px-3 py-1.5 rounded-lg transition-colors font-label-sm text-label-sm inline-flex items-center gap-1 shadow-sm ${
                        isRedFlag
                          ? 'bg-surface-container-highest hover:bg-error hover:text-on-error text-error'
                          : 'bg-surface-container-highest hover:bg-primary hover:text-on-primary text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">
                        edit_note
                      </span>
                      Revisar
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
