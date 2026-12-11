export function QuizQuestionPreview() {
  return (
    <div className="rounded-xl bg-surface-container p-space-lg flex flex-col gap-space-md shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-space-xs">
          <span className="material-symbols-outlined text-secondary">
            visibility
          </span>
          <h3 className="font-headline-sm text-headline-sm text-on-surface">
            Vista Previa de Preguntas
          </h3>
        </div>
        <span className="font-caption text-caption text-outline bg-surface-container-highest px-3 py-1 rounded-full">
          Sin respuestas marcadas
        </span>
      </div>

      <div className="p-space-md rounded-xl bg-surface-container-high flex flex-col gap-space-md">
        <div className="flex items-center justify-between text-body-sm text-outline">
          <span className="font-label-sm text-label-sm text-primary uppercase tracking-wider">
            Pregunta Ejemplo • 01
          </span>
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-container text-tertiary text-xs">
            <span className="material-symbols-outlined text-xs">timer</span>
            <span>30s</span>
          </div>
        </div>

        <p className="font-label-lg text-label-lg text-on-surface leading-snug">
          Cuando comiences el quiz, verás preguntas de opción múltiple con 4
          alternativas, un cronómetro dinámico y feedback inmediato en cada
          respuesta.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-xs">
          {['A', 'B', 'C', 'D'].map((label) => (
            <div
              key={label}
              className="flex items-center gap-space-xs p-3 rounded-lg bg-surface-container"
            >
              <span className="w-7 h-7 rounded-md bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md flex items-center justify-center">
                {label}
              </span>
              <span className="font-body-sm text-body-sm text-outline italic">
                Alternativa {label}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-body-sm text-outline pt-space-xs">
          <div className="flex items-center gap-1.5 text-xs text-secondary">
            <span className="material-symbols-outlined text-xs">info</span>
            <span>Las alternativas se aleatorizan en cada intento.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
