'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface MyPosition {
  position: number | null;
  user: { displayName: string; username: string } | null;
  level?: number;
  totalXp: number;
  accuracyAvg?: number;
  quizzesCompleted?: number;
  bestStreak?: number;
  message?: string;
}

export function MyPositionBar() {
  const { data, isLoading } = useQuery<MyPosition>({
    queryKey: ['my-position'],
    queryFn: () =>
      api.get<MyPosition>('/ranking/me', {
        skipAuthRedirect: true,
        skipRefresh: true,
      }),
    staleTime: 60 * 1000,
    retry: false,
  });

  if (isLoading || !data || !data.position || !data.user) {
    return null;
  }

  return (
    <div className="sticky top-24 z-30 w-full">
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-surface-container-highest via-surface-container-high to-surface-container-highest shadow-[0_8px_32px_rgba(0,0,0,0.6)] backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-space-md w-full md:w-auto">
          <div className="flex flex-col items-center justify-center w-14 h-14 rounded-2xl bg-primary-container text-on-primary font-headline-md font-black shrink-0 shadow-[0_0_20px_rgba(128,131,255,0.6)]">
            #{data.position}
          </div>
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center font-bold text-on-surface">
                {data.user.displayName.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="flex flex-col truncate">
              <span className="font-headline-sm font-bold text-on-surface truncate">
                Tú ({data.user.displayName})
              </span>
              <span className="font-body-sm text-body-sm text-emerald-400">
                {data.quizzesCompleted ?? 0} quizzes completados
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-space-lg w-full md:w-auto justify-between md:justify-end">
          <div className="flex flex-col items-start md:items-end">
            <span className="font-caption text-caption text-outline">
              Tus Puntos XP
            </span>
            <span className="font-headline-md font-black text-primary">
              {data.totalXp.toLocaleString()} XP
            </span>
          </div>
          <a
            href="/quizzes"
            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(192,193,255,0.4)] whitespace-nowrap"
          >
            Jugar Ahora
          </a>
        </div>
      </div>
    </div>
  );
}
