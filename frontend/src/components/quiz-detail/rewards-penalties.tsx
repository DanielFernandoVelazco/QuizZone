interface RewardsProps {
  xpReward: number;
  coinReward: number;
  requiredAccuracy: number;
}

export function QuizRewardsPenalties({
  xpReward,
  coinReward,
  requiredAccuracy,
}: RewardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
      {/* Rewards */}
      <div className="rounded-xl bg-surface-container p-space-lg flex flex-col gap-space-md shadow-md relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-32 h-32 rounded-full bg-tertiary/10 blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs text-on-surface">
            <span className="material-symbols-outlined text-tertiary">
              military_tech
            </span>
            <h3 className="font-headline-sm text-headline-sm">
              Recompensas (+{requiredAccuracy}%)
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-tertiary/20 text-tertiary font-label-sm text-label-sm">
            Élite
          </span>
        </div>

        <div className="flex flex-col gap-space-sm">
          <div className="flex items-center gap-space-sm p-2 rounded-lg bg-surface-container-high">
            <div className="w-10 h-10 rounded-lg bg-primary-container/30 text-primary flex items-center justify-center font-bold text-label-md">
              XP
            </div>
            <div className="flex-1">
              <div className="font-label-md text-label-md text-on-surface">
                +{xpReward} Puntos XP
              </div>
              <div className="font-caption text-caption text-outline">
                Acelera tu subida en el leaderboard
              </div>
            </div>
          </div>

          <div className="flex items-center gap-space-sm p-2 rounded-lg bg-surface-container-high">
            <div className="w-10 h-10 rounded-lg bg-tertiary-container/30 text-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined">workspace_premium</span>
            </div>
            <div className="flex-1">
              <div className="font-label-md text-label-md text-on-surface">
                Medalla Oficial
              </div>
              <div className="font-caption text-caption text-outline">
                Insignia coleccionable en tu perfil
              </div>
            </div>
          </div>

          <div className="flex items-center gap-space-sm p-2 rounded-lg bg-surface-container-high">
            <div className="w-10 h-10 rounded-lg bg-secondary-container/30 text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined">monetization_on</span>
            </div>
            <div className="flex-1">
              <div className="font-label-md text-label-md text-on-surface">
                +{coinReward} Monedas Pulse
              </div>
              <div className="font-caption text-caption text-outline">
                Canjeables por avatares y comodines
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rules */}
      <div className="rounded-xl bg-surface-container p-space-lg flex flex-col gap-space-md shadow-md relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-32 h-32 rounded-full bg-error/10 blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs text-on-surface">
            <span className="material-symbols-outlined text-error">gavel</span>
            <h3 className="font-headline-sm text-headline-sm">
              Reglas de Combate
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-error-container/40 text-error font-label-sm text-label-sm">
            Estrictas
          </span>
        </div>

        <div className="flex flex-col gap-space-sm">
          <div className="p-2.5 rounded-lg bg-surface-container-high flex items-start gap-space-xs">
            <span className="material-symbols-outlined text-error text-lg shrink-0 mt-0.5">
              heart_minus
            </span>
            <div>
              <div className="font-label-md text-label-md text-on-surface">
                3 Vidas por Partida
              </div>
              <div className="font-body-sm text-body-sm text-outline">
                Perderás una vida por cada respuesta errónea o tiempo agotado.
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-surface-container-high flex items-start gap-space-xs">
            <span className="material-symbols-outlined text-tertiary text-lg shrink-0 mt-0.5">
              bolt
            </span>
            <div>
              <div className="font-label-md text-label-md text-on-surface">
                Multiplicador de Racha
              </div>
              <div className="font-body-sm text-body-sm text-outline">
                Aciertos consecutivos elevan el bonus (hasta x3.5).
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-surface-container-high flex items-start gap-space-xs">
            <span className="material-symbols-outlined text-primary text-lg shrink-0 mt-0.5">
              timer
            </span>
            <div>
              <div className="font-label-md text-label-md text-on-surface">
                Reloj Implacable
              </div>
              <div className="font-body-sm text-body-sm text-outline">
                Responder en menos de 8s otorga bonificación por velocidad.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
