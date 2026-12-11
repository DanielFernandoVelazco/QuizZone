'use client';

import { Toggle } from './toggle';

interface GameplaySettings {
  sfxEnabled: boolean;
  sfxVolume: number;
  musicEnabled: boolean;
  soundtrack: string;
  keyboardShortcuts: boolean;
  quickConfirm: boolean;
  webglParticles: boolean;
}

interface Props {
  value: GameplaySettings;
  onChange: (next: GameplaySettings) => void;
}

export function GameplaySection({ value, onChange }: Props) {
  const update = <K extends keyof GameplaySettings>(
    key: K,
    v: GameplaySettings[K],
  ) => onChange({ ...value, [key]: v });

  return (
    <section className="bg-surface-container-low rounded-xl p-space-lg shadow-xl">
      <div className="flex items-center gap-space-sm mb-space-lg pb-space-sm bg-surface-container-high/40 p-space-sm rounded-lg">
        <div className="w-10 h-10 rounded-lg bg-primary-container/20 text-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl">
            sports_esports
          </span>
        </div>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
            Preferencias de Gameplay
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Calibra el sonido, atajos y velocidad de respuesta.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-space-md">
        {/* SFX */}
        <div className="p-space-md rounded-xl bg-surface-container flex flex-col gap-space-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-space-sm">
              <span className="material-symbols-outlined text-primary mt-0.5">
                volume_up
              </span>
              <div>
                <span className="font-label-lg text-label-lg text-on-surface">
                  Efectos de sonido (SFX)
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Tics, impactos y multiplicadores de combo.
                </p>
              </div>
            </div>
            <Toggle
              checked={value.sfxEnabled}
              onChange={(v) => update('sfxEnabled', v)}
            />
          </div>
          {value.sfxEnabled && (
            <div className="flex items-center gap-space-md pt-2 pl-9">
              <span className="material-symbols-outlined text-outline text-sm">
                volume_down
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={value.sfxVolume}
                onChange={(e) => update('sfxVolume', Number(e.target.value))}
                className="w-full h-2 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <span className="font-mono font-label-md text-label-md text-primary w-12 text-right">
                {value.sfxVolume}%
              </span>
            </div>
          )}
        </div>

        {/* Music */}
        <div className="p-space-md rounded-xl bg-surface-container flex flex-col gap-space-md">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-space-sm">
              <span className="material-symbols-outlined text-tertiary mt-0.5">
                graphic_eq
              </span>
              <div>
                <span className="font-label-lg text-label-lg text-on-surface">
                  Música ambiental
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Banda sonora adaptativa que sube el tempo en los últimos 5s.
                </p>
              </div>
            </div>
            <Toggle
              checked={value.musicEnabled}
              onChange={(v) => update('musicEnabled', v)}
              color="tertiary"
            />
          </div>
        </div>

        {/* Keyboard */}
        <div className="p-space-md rounded-xl bg-surface-container flex items-center justify-between gap-space-sm">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-primary mt-0.5">
              keyboard
            </span>
            <div>
              <span className="font-label-lg text-label-lg text-on-surface">
                Atajos de teclado
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Usar teclas 1-4 y Enter en los quizzes.
              </p>
            </div>
          </div>
          <Toggle
            checked={value.keyboardShortcuts}
            onChange={(v) => update('keyboardShortcuts', v)}
          />
        </div>

        {/* Quick confirm */}
        <div className="p-space-md rounded-xl bg-surface-container flex items-center justify-between gap-space-sm">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-tertiary mt-0.5">
              bolt
            </span>
            <div>
              <span className="font-label-lg text-label-lg text-on-surface">
                Modo de confirmación rápida
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Confirmar con un solo clic vs. botón secundario.
              </p>
            </div>
          </div>
          <Toggle
            checked={value.quickConfirm}
            onChange={(v) => update('quickConfirm', v)}
            color="tertiary"
          />
        </div>
      </div>
    </section>
  );
}
