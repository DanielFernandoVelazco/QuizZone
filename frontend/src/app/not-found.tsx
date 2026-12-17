import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-margin text-center bg-surface">
      <span className="material-symbols-outlined text-[120px] text-outline mb-4 select-none">
        explore_off
      </span>
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface font-extrabold tracking-tight">
        404
      </h1>
      <h2 className="text-headline-md text-on-surface-variant font-bold mt-2">
        Página no encontrada
      </h2>
      <p className="text-body-md text-on-surface-variant max-w-md mt-2">
        La ruta que buscas no existe o fue movida. Prueba volver al inicio o
        explorar los quizzes disponibles.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-space-md mt-space-lg">
        <Link
          href="/"
          className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md shadow-[0_0_24px_-2px_rgba(192,193,255,0.5)] hover:scale-105 transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">home</span>
          Ir al inicio
        </Link>
        <Link
          href="/quizzes"
          className="px-6 py-3 rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-surface-container-highest transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">quiz</span>
          Explorar Quizzes
        </Link>
      </div>
    </div>
  );
}
