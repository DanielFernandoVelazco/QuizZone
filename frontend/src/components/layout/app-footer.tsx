import Link from 'next/link';

export function AppFooter() {
  return (
    <footer className="w-full bg-surface-container-lowest mt-space-xl py-space-xl">
      <div className="w-full px-margin flex flex-col md:flex-row items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm">
          <span className="font-headline-sm text-headline-sm font-bold text-on-surface-variant">
            Quiz<span className="text-primary">Pulse</span>
          </span>
        </div>
        <p className="font-body-sm text-body-sm text-outline">
          © 2025 QuizPulse Platform. Desafía tu mente en tiempo real.
        </p>
        <div className="flex items-center gap-space-lg font-label-sm text-label-sm text-outline">
          <Link href="#" className="hover:text-on-surface transition-colors">
            Términos de Servicio
          </Link>
          <Link href="#" className="hover:text-on-surface transition-colors">
            Privacidad
          </Link>
          <Link href="#" className="hover:text-on-surface transition-colors">
            Soporte
          </Link>
        </div>
      </div>
    </footer>
  );
}
