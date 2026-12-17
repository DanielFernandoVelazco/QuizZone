'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Error boundary:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-margin text-center bg-surface">
      <span className="material-symbols-outlined text-[120px] text-error mb-4 select-none">
        error
      </span>
      <h1 className="text-headline-lg text-on-surface font-extrabold tracking-tight">
        Algo salió mal
      </h1>
      <p className="text-body-md text-on-surface-variant max-w-md mt-2">
        Ocurrió un error inesperado. Puedes intentar recargar la página o volver
        al inicio.
      </p>

      {error.digest && (
        <p className="font-caption text-caption text-outline mt-2 font-mono">
          Error ID: {error.digest}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-space-md mt-space-lg">
        <button
          onClick={reset}
          className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md shadow-[0_0_24px_-2px_rgba(192,193,255,0.5)] hover:scale-105 transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">refresh</span>
          Reintentar
        </button>
        <Link
          href="/"
          className="px-6 py-3 rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-surface-container-highest transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">home</span>
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
