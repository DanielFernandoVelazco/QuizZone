interface Props {
  result: {
    xpEarned: number;
    timeSpentMs: number;
    bestStreak: number;
    coinsEarned: number;
    levelBefore: number;
    levelAfter: number;
    leveledUp: boolean;
  };
}

export function MetricCards({ result }: Props) {
  const timeInSec = Math.round(result.timeSpentMs / 1000);
  const timeMin = Math.floor(timeInSec / 60);
  const timeRem = timeInSec % 60;
  const timeStr = `${timeMin}m ${timeRem}s`;

  return (
    <div className="flex flex-col gap-space-md">
      {result.leveledUp && (
        <div className="p-space-md rounded-xl bg-gradient-to-r from-primary-container/30 to-secondary-container/30 flex items-center gap-space-md shadow-lg">
          <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-2xl">
              trending_up
            </span>
          </div>
          <div>
            <div className="font-headline-sm font-bold text-on-surface">
              ¡Subiste de nivel!
            </div>
            <div className="text-body-sm text-on-surface-variant">
              Nivel {result.levelBefore} →{' '}
              <span className="text-primary font-bold">
                Nivel {result.levelAfter}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="p-space-md rounded-xl bg-surface-container flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="font-label-md text-label-md text-on-surface-variant">
              Experiencia
            </span>
            <span className="p-2 rounded-lg bg-primary/10 text-primary material-symbols-outlined text-lg">
              bolt
            </span>
          </div>
          <div>
            <span className="text-headline-md text-on-surface font-extrabold">
              +{result.xpEarned.toLocaleString()} XP
            </span>
            <p className="text-body-sm text-outline mt-1">
              Acumulado en tu perfil
            </p>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="font-label-md text-label-md text-on-surface-variant">
              Tiempo Total
            </span>
            <span className="p-2 rounded-lg bg-surface-container-highest text-secondary material-symbols-outlined text-lg">
              timer
            </span>
          </div>
          <div>
            <span className="text-headline-md text-on-surface font-extrabold">
              {timeStr}
            </span>
            <p className="text-body-sm text-outline mt-1">
              Duración de la partida
            </p>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="font-label-md text-label-md text-on-surface-variant">
              Mejor Racha
            </span>
            <span className="p-2 rounded-lg bg-tertiary-container/30 text-tertiary material-symbols-outlined text-lg">
              local_fire_department
            </span>
          </div>
          <div>
            <span className="text-headline-md text-on-surface font-extrabold">
              {result.bestStreak} aciertos
            </span>
            <p className="text-body-sm text-outline mt-1">Consecutivos</p>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between mb-space-sm">
            <span className="font-label-md text-label-md text-on-surface-variant">
              Monedas Pulse
            </span>
            <span className="p-2 rounded-lg bg-secondary/10 text-secondary material-symbols-outlined text-lg">
              monetization_on
            </span>
          </div>
          <div>
            <span className="text-headline-md text-on-surface font-extrabold">
              +{result.coinsEarned.toLocaleString()}
            </span>
            <p className="text-body-sm text-outline mt-1">Para la tienda</p>
          </div>
        </div>
      </div>
    </div>
  );
}
