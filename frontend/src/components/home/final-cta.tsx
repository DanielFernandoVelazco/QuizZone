import Link from 'next/link';

export function FinalCTA() {
  return (
    <section className="w-full px-margin py-space-xl">
      <div className="max-w-7xl mx-auto relative rounded-3xl overflow-hidden bg-gradient-to-r from-secondary-container/80 via-surface-container-high to-surface-container-high p-space-lg sm:p-space-xl shadow-2xl">
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-primary/20 rounded-full blur-[90px]" />

        <div className="relative z-10">
          <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest font-bold">
            Comunidad Global
          </span>
          <h2 className="text-headline-xl-mobile md:text-headline-xl text-on-surface font-extrabold tracking-tight mt-2">
            Únete a QuizPulse y lleva tu intelecto a la cima
          </h2>
          <p className="text-body-lg text-on-surface-variant max-w-2xl mt-3">
            Crea tu perfil personalizado en segundos, compite con colegas en
            salas privadas y escala posiciones en el ranking mundial.
          </p>
          <div className="pt-space-lg flex flex-wrap items-center gap-space-md">
            <Link
              href="/login"
              className="px-8 py-4 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-[0_0_24px_-2px_rgba(192,193,255,0.6)] hover:scale-105 active:scale-95 transition-all"
            >
              Crear Cuenta Gratuita
            </Link>
            <Link
              href="/quizzes"
              className="px-6 py-4 rounded-xl bg-surface-container-lowest/80 hover:bg-surface-container-lowest text-on-surface font-label-md text-label-md transition-colors"
            >
              Explorar Quizzes
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
