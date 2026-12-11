'use client';

import { Toggle } from './toggle';

interface PrivacySettings {
  publicLeaderboard: boolean;
  allowStrangerDuels: boolean;
}

interface Props {
  value: PrivacySettings;
  onChange: (next: PrivacySettings) => void;
}

export function PrivacySection({ value, onChange }: Props) {
  return (
    <section className="bg-surface-container-low rounded-xl p-space-lg shadow-xl">
      <div className="flex items-center gap-space-sm mb-space-lg pb-space-sm bg-surface-container-high/40 p-space-sm rounded-lg">
        <div className="w-10 h-10 rounded-lg bg-surface-container-highest text-on-surface flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl">
            privacy_tip
          </span>
        </div>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
            Privacidad &amp; Seguridad
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Controla la visibilidad de tu rango.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-space-md">
        <div className="p-space-md rounded-xl bg-surface-container flex items-center justify-between gap-space-sm">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-tertiary mt-0.5">
              leaderboard
            </span>
            <div>
              <span className="font-label-lg text-label-lg text-on-surface">
                Perfil en leaderboard público
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Permite que otros vean tus medallas y posición.
              </p>
            </div>
          </div>
          <Toggle
            checked={value.publicLeaderboard}
            onChange={(v) => onChange({ ...value, publicLeaderboard: v })}
            color="tertiary"
          />
        </div>

        <div className="p-space-md rounded-xl bg-surface-container flex items-center justify-between gap-space-sm">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-outline mt-0.5">
              lock_person
            </span>
            <div>
              <span className="font-label-lg text-label-lg text-on-surface">
                Desafíos de desconocidos
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Si está inactivo, solo amigos pueden retarte.
              </p>
            </div>
          </div>
          <Toggle
            checked={value.allowStrangerDuels}
            onChange={(v) => onChange({ ...value, allowStrangerDuels: v })}
          />
        </div>

        <div className="p-space-md rounded-xl bg-error-container/15 flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-error">
              warning
            </span>
            <div>
              <span className="font-label-md text-label-md text-error font-bold">
                Zona de Riesgo
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Cerrar sesión en todos los dispositivos.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="px-4 py-2 rounded-xl bg-surface-container-high text-error hover:bg-error-container hover:text-on-error font-label-md text-label-md transition-all"
          >
            Cerrar todas
          </button>
        </div>
      </div>
    </section>
  );
}
