interface Competency {
  title: string;
  description: string;
}

const DEFAULT_COMPETENCIES: Competency[] = [
  {
    title: 'Comprensión conceptual',
    description: 'Identificar los principios clave del tema evaluado.',
  },
  {
    title: 'Aplicación práctica',
    description: 'Resolver escenarios reales con las herramientas correctas.',
  },
  {
    title: 'Razonamiento crítico',
    description: 'Detectar errores sutiles y elegir la mejor alternativa.',
  },
  {
    title: 'Velocidad de respuesta',
    description: 'Responder con precisión en tiempos competitivos.',
  },
];

export function QuizCompetencies({
  competencies = DEFAULT_COMPETENCIES,
}: {
  competencies?: Competency[];
}) {
  return (
    <div className="rounded-xl bg-surface-container p-space-lg shadow-md flex flex-col gap-space-md">
      <div className="flex items-center gap-space-xs">
        <span className="material-symbols-outlined text-primary">
          psychology
        </span>
        <h2 className="font-headline-sm text-headline-sm">
          Competencias Evaluadas
        </h2>
      </div>

      <p className="text-body-md text-on-surface-variant">
        Este quiz evalúa las siguientes competencias técnicas. Cada pregunta
        plantea escenarios con restricciones reales del dominio.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm mt-space-xs">
        {competencies.map((c) => (
          <div
            key={c.title}
            className="p-space-sm rounded-lg bg-surface-container-high flex items-start gap-space-xs"
          >
            <span className="material-symbols-outlined text-tertiary text-lg shrink-0">
              check_circle
            </span>
            <div>
              <div className="font-label-md text-label-md text-on-surface">
                {c.title}
              </div>
              <div className="font-body-sm text-body-sm text-outline">
                {c.description}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
