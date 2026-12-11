'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';

interface StartAttemptResponse {
  attemptId: string;
}

export function QuizLaunchCard({
  quizSlug,
  lives,
  questionCount,
}: {
  quizSlug: string;
  lives: number;
  questionCount: number;
}) {
  const router = useRouter();
  const [soundEnabled, setSoundEnabled] = useState(true);

  const startMutation = useMutation({
    mutationFn: () =>
      api.post<StartAttemptResponse>('/attempts', { quizSlug }),
    onSuccess: (data) => {
      router.push(`/jugar/${data.attemptId}`);
    },
    onError: (err) => {
      const msg =
        err instanceof ApiError ? err.message : 'Error al iniciar el intento';
      toast.error(msg);
    },
  });

  return (
    <div className="w-full rounded-2xl bg-surface-container-high p-space-md sm:p-space-lg shadow-2xl flex flex-col gap-space-md relative overflow-hidden ring-1 ring-primary/20">
      <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-primary via-secondary to-tertiary" />

      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
          Estado de Sesión
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container/30 text-secondary text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          Servidor Listo
        </span>
      </div>

      <div className="p-space-sm rounded-xl bg-surface-container flex items-center justify-between">
        <div className="flex items-center gap-space-xs">
          <div className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-tertiary">
            <span className="material-symbols-outlined text-base">favorite</span>
          </div>
          <div>
            <div className="font-label-sm text-label-sm text-on-surface">
              Vidas Iniciales
            </div>
            <div className="font-caption text-caption text-outline">
              {lives} de {lives} disponibles
            </div>
          </div>
        </div>
        <div className="flex gap-1 text-error">
          {Array.from({ length: lives }).map((_, i) => (
            <span key={i} className="material-symbols-outlined text-lg">
              favorite
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between px-space-xs py-1">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-on-surface-variant text-base">
            volume_up
          </span>
          <span className="font-body-sm text-body-sm text-on-surface">
            Efectos de Sonido SFX
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={soundEnabled}
          onClick={() => setSoundEnabled(!soundEnabled)}
          className={`w-10 h-6 rounded-full p-0.5 flex items-center transition-all ${
            soundEnabled ? 'bg-primary-container justify-end' : 'bg-surface-container-highest justify-start'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
        </button>
      </div>

      <div className="flex flex-col gap-space-xs pt-space-xs">
        <Button
          variant="primary"
          size="lg"
          className="w-full py-4 text-headline-sm font-bold"
          onClick={() => startMutation.mutate()}
          disabled={startMutation.isPending}
        >
          <span className="material-symbols-outlined text-2xl">play_arrow</span>
          <span>
            {startMutation.isPending
              ? 'Iniciando...'
              : `¡Comenzar Desafío (${questionCount} preguntas)!`}
          </span>
        </Button>
      </div>

      <p className="font-caption text-caption text-center text-outline">
        Al iniciar, el contador de {questionCount * 30}s comenzará inmediatamente.
      </p>
    </div>
  );
}
