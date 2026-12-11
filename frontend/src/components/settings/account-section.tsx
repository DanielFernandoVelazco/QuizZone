'use client';

interface AccountSettings {
  displayName: string;
  bio: string;
  locale: string;
}

interface Props {
  value: AccountSettings;
  onChange: (next: AccountSettings) => void;
  user: { email: string; username: string };
}

export function AccountSection({ value, onChange, user }: Props) {
  return (
    <section className="bg-surface-container-low rounded-xl p-space-lg shadow-xl">
      <div className="flex items-center gap-space-sm mb-space-lg pb-space-sm bg-surface-container-high/40 p-space-sm rounded-lg">
        <div className="w-10 h-10 rounded-lg bg-secondary-container/30 text-secondary flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl">
            account_circle
          </span>
        </div>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
            Perfil &amp; Credenciales
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Identidad visible para torneos y salas privadas.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        <div className="flex flex-col gap-1.5">
          <label className="font-label-md text-label-md text-on-surface">
            Nombre para mostrar
          </label>
          <input
            type="text"
            value={value.displayName}
            onChange={(e) => onChange({ ...value, displayName: e.target.value })}
            className="w-full h-10 px-4 rounded-xl bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-md"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-label-md text-label-md text-on-surface">
            Nombre de usuario
          </label>
          <input
            type="text"
            value={`@${user.username}`}
            disabled
            className="w-full h-10 px-4 rounded-xl bg-surface-container text-on-surface-variant cursor-not-allowed shadow-inner text-body-md font-mono"
          />
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label className="font-label-md text-label-md text-on-surface">
            Correo electrónico
          </label>
          <div className="relative flex items-center">
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full h-10 px-4 pr-24 rounded-xl bg-surface-container text-on-surface-variant cursor-not-allowed shadow-inner text-body-md"
            />
            <span className="absolute right-2 px-2 py-1 rounded-md bg-secondary-container/60 text-on-secondary-container font-label-sm text-xs flex items-center gap-1 shadow-sm">
              <span className="material-symbols-outlined text-xs">
                check_circle
              </span>
              Verificado
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label className="font-label-md text-label-md text-on-surface">
            Biografía / Lema
          </label>
          <textarea
            rows={3}
            maxLength={160}
            value={value.bio}
            onChange={(e) => onChange({ ...value, bio: e.target.value })}
            className="w-full p-3.5 rounded-xl bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-inner resize-none text-body-md"
          />
          <span className="text-caption text-caption text-outline text-right font-mono">
            {value.bio.length} / 160
          </span>
        </div>
      </div>
    </section>
  );
}
