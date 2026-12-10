import Link from 'next/link';

export function Hero() {
  return (
    <section className="relative w-full overflow-hidden px-margin py-space-xl">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-primary-container/20 rounded-full blur-[120px] -z-10" />
      <div className="pointer-events-none absolute top-40 right-10 w-96 h-96 bg-tertiary/15 rounded-full blur-[100px] -z-10" />
      <div className="pointer-events-none absolute bottom-0 left-12 w-80 h-80 bg-secondary-container/25 rounded-full blur-[90px] -z-10" />

      <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-space-xs px-3.5 py-1.5 rounded-full bg-surface-container-high/90 shadow-[0_0_20px_-3px_rgba(192,193,255,0.3)] mb-space-md animate-pulse">
          <span className="w-2.5 h-2.5 rounded-full bg-tertiary" />
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary">
            Temporada 4 • Torneo Relámpago
          </span>
        </div>

        <h1 className="text-display-lg-mobile md:text-display-lg max-w-4xl tracking-tight text-on-surface mb-space-md">
          Desafía tu mente, compite en{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-tertiary">
            tiempo real
          </span>{' '}
          y sube de nivel
        </h1>

        <p className="text-body-lg text-on-surface-variant max-w-2xl mb-space-lg">
          Enfréntate a miles de mentes ágiles, acumula rachas invictas, domina
          las tablas de clasificación mundial y desbloquea recompensas
          legendarias cada 24 horas.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-space-md mb-space-xl">
          <Link
            href="/quizzes"
            className="group relative px-8 py-4 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-[0_0_24px_-2px_rgba(192,193,255,0.6)] hover:shadow-[0_0_32px_2px_rgba(192,193,255,0.85)] hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-xl">
              bolt
            </span>
            <span>Jugar Ahora</span>
            <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </Link>
          <Link
            href="/categorias"
            className="px-7 py-4 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-lg text-label-lg transition-all duration-200 flex items-center gap-2 shadow-md"
          >
            <span className="material-symbols-outlined text-xl text-secondary">
              category
            </span>
            <span>Explorar Categorías</span>
          </Link>
        </div>

        <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-space-sm bg-surface-container-low/80 backdrop-blur-md p-space-sm rounded-2xl shadow-xl">
          {[
            {
              icon: 'groups',
              value: '14,280',
              label: 'Jugadores en Línea',
              color: 'primary',
            },
            {
              icon: 'psychology',
              value: '+85,420',
              label: 'Quizzes Hoy',
              color: 'tertiary',
            },
            {
              icon: 'military_tech',
              value: '50,000 XP',
              label: 'Premio de Temporada',
              color: 'secondary',
            },
          ].map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-space-sm p-4 rounded-xl bg-surface-container/60 hover:bg-surface-container transition-colors"
            >
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  s.color === 'primary'
                    ? 'bg-primary-container/20 text-primary'
                    : s.color === 'tertiary'
                      ? 'bg-tertiary-container/30 text-tertiary'
                      : 'bg-secondary-container/40 text-secondary'
                }`}
              >
                <span className="material-symbols-outlined text-2xl">
                  {s.icon}
                </span>
              </div>
              <div className="text-left">
                <div className="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">
                  {s.value}
                </div>
                <div className="font-caption text-caption text-outline uppercase tracking-wider">
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
