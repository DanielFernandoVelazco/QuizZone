'use client';

import { Toggle } from './toggle';

interface NotificationSettings {
  dailyStreakReminder: boolean;
  reminderTime: string;
  duelChallenges: boolean;
  weeklyProgressEmail: boolean;
}

interface Props {
  value: NotificationSettings;
  onChange: (next: NotificationSettings) => void;
}

export function NotificationsSection({ value, onChange }: Props) {
  const update = <K extends keyof NotificationSettings>(
    key: K,
    v: NotificationSettings[K],
  ) => onChange({ ...value, [key]: v });

  return (
    <section className="bg-surface-container-low rounded-xl p-space-lg shadow-xl">
      <div className="flex items-center gap-space-sm mb-space-lg pb-space-sm bg-surface-container-high/40 p-space-sm rounded-lg">
        <div className="w-10 h-10 rounded-lg bg-tertiary-container/30 text-tertiary flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl">
            notifications_active
          </span>
        </div>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
            Notificaciones
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Mantén tu racha intacta y no pierdas torneos.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-space-md">
        <div className="p-space-md rounded-xl bg-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-tertiary mt-0.5">
              local_fire_department
            </span>
            <div>
              <span className="font-label-lg text-label-lg text-on-surface">
                Recordatorio de racha diaria
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Aviso antes de que expire tu multiplicador diario.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-space-md self-end sm:self-auto">
            <input
              type="time"
              value={value.reminderTime}
              onChange={(e) => update('reminderTime', e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface font-mono text-label-md focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
            />
            <Toggle
              checked={value.dailyStreakReminder}
              onChange={(v) => update('dailyStreakReminder', v)}
              color="tertiary"
            />
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container flex items-center justify-between gap-space-sm">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-primary mt-0.5">
              swords
            </span>
            <div>
              <span className="font-label-lg text-label-lg text-on-surface">
                Alertas de duelos
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Push cuando alguien desafíe tu puntaje.
              </p>
            </div>
          </div>
          <Toggle
            checked={value.duelChallenges}
            onChange={(v) => update('duelChallenges', v)}
          />
        </div>

        <div className="p-space-md rounded-xl bg-surface-container flex items-center justify-between gap-space-sm">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-secondary mt-0.5">
              insights
            </span>
            <div>
              <span className="font-label-lg text-label-lg text-on-surface">
                Resumen semanal por correo
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Precisión, XP acumulada e insignias nuevas.
              </p>
            </div>
          </div>
          <Toggle
            checked={value.weeklyProgressEmail}
            onChange={(v) => update('weeklyProgressEmail', v)}
          />
        </div>
      </div>
    </section>
  );
}
