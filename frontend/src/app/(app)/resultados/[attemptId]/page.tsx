import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { RankTrophy } from '@/components/results/rank-trophy';
import { MetricCards } from '@/components/results/metric-cards';
import { RetryButton } from '@/components/results/retry-button';
import { RecentAchievements } from '@/components/results/recent-achievements';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface Result {
  attemptId: string;
  quiz: { slug: string; title: string; requiredAccuracy: number };
  status: string;
  totalQuestions: number;
  totalScore: number;
  accuracy: number;
  correctCount: number;
  wrongCount: number;
  bestStreak: number;
  timeSpentMs: number;
  rank: string;
  xpEarned: number;
  coinsEarned: number;
  isVictory: boolean;
  levelBefore: number;
  levelAfter: number;
  leveledUp: boolean;
}

export default async function ResultadosPage({
  params,
}: {
  params: { attemptId: string };
}) {
  const cookieHeader = cookies().toString();

  let res: Response;
  try {
    res = await fetch(`${API_URL}/attempts/${params.attemptId}/result`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
  } catch {
    notFound();
  }

  if (res.status === 400) redirect(`/jugar/${params.attemptId}`);
  if (res.status === 401)
    redirect(`/login?next=/resultados/${params.attemptId}`);
  if (!res.ok) notFound();

  const result: Result = await res.json();

  return (
    <div className="flex flex-col w-full">
      {/* Hero */}
      <section className="relative w-full px-margin pt-space-lg pb-space-xl flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-space-xs px-4 py-1.5 rounded-full bg-surface-container-high shadow-sm mb-space-md">
          <span
            className="material-symbols-outlined text-tertiary text-sm"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            military_tech
          </span>
          <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-wider">
            {result.isVictory ? 'Desafío Superado' : 'Desafío Completado'}
          </span>
        </div>

        <h1 className="text-headline-xl-mobile md:text-display-lg text-on-surface tracking-tight max-w-4xl">
          {result.isVictory ? '¡Victoria!' : '¡Buen intento!'}
        </h1>
        <p className="text-body-lg text-on-surface-variant max-w-2xl mt-space-xs">
          {result.isVictory
            ? `Has demostrado dominio en "${result.quiz.title}".`
            : `Necesitabas ${result.quiz.requiredAccuracy}% de precisión. ¡Inténtalo de nuevo!`}
        </p>

        <div className="w-full max-w-3xl mt-space-lg">
          <RankTrophy result={result} />
        </div>
      </section>

      {/* Metrics */}
      <section className="w-full px-margin py-space-md max-w-6xl mx-auto">
        <MetricCards result={result} />
      </section>

      {/* Achievements */}
      <section className="w-full px-margin py-space-lg max-w-6xl mx-auto">
        <RecentAchievements />
      </section>

      {/* Actions */}
      <section className="w-full px-margin py-space-lg max-w-6xl mx-auto">
        <div className="w-full bg-surface-container p-space-lg rounded-xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-space-md">
          <div className="flex flex-wrap items-center gap-space-sm w-full md:w-auto">
            <Link
              href={`/resultados/${params.attemptId}/revision`}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-[0_0_20px_-3px_rgba(192,193,255,0.4)] hover:brightness-110 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-xl">
                fact_check
              </span>
              <span>Revisar Respuestas</span>
            </Link>
            <RetryButton quizSlug={result.quiz.slug} />
          </div>
          <div className="flex items-center gap-space-sm w-full md:w-auto">
            <Link
              href="/quizzes"
              className="flex items-center gap-2 px-4 py-3 rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-label-md text-label-md transition-all"
            >
              <span className="material-symbols-outlined text-lg">
                dashboard
              </span>
              <span>Explorar Quizzes</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
