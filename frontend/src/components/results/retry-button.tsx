'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';

interface StartResponse {
  attemptId: string;
}

export function RetryButton({ quizSlug }: { quizSlug: string }) {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: () => api.post<StartResponse>('/attempts', { quizSlug }),
    onSuccess: (data) => {
      router.push(`/jugar/${data.attemptId}`);
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : 'Error';
      toast.error(msg);
    },
  });

  return (
    <button
      type="button"
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
      className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-container-highest font-label-lg text-label-lg active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
    >
      <span className="material-symbols-outlined text-xl">replay</span>
      <span>{mutation.isPending ? 'Iniciando...' : 'Jugar Otra Vez'}</span>
    </button>
  );
}
