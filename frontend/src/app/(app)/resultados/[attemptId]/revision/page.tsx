import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { ReviewMatrix } from '@/components/review/review-matrix';
import { ReviewList } from '@/components/review/review-list';
import type { ReviewQuestion } from '@/components/review/question-review-card';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface ReviewData {
  attemptId: string;
  quizSlug: string;
  quizTitle: string;
  status: string;
  summary: {
    totalQuestions: number;
    totalScore: number;
    accuracy: number;
    correctCount: number;
    wrongCount: number;
    timeSpentMs: number;
    rank: string;
    xpEarned: number;
  };
  questions: ReviewQuestion[];
}

export default async function RevisionPage({
  params,
}: {
  params: { attemptId: string };
}) {
  const cookieHeader = cookies().toString();

  let res: Response;
  try {
    res = await fetch(`${API_URL}/attempts/${params.attemptId}/review`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
  } catch {
    notFound();
  }

  if (res.status === 400) redirect(`/jugar/${params.attemptId}`);
  if (res.status === 401)
    redirect(`/login?next=/resultados/${params.attemptId}/revision`);
  if (!res.ok) notFound();

  const data: ReviewData = await res.json();

  const timeMin = Math.floor(data.summary.timeSpentMs / 60000);
  const timeSec = Math.floor((data.summary.timeSpentMs % 60000) / 1000);

  return (
    <div className="w-full px-margin py-space-lg max-w-7xl mx-auto flex flex-col gap-space-lg">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md bg-surface-container-low rounded-xl p-space-lg shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-secondary" />
        <div className="flex flex-col gap-space-xs z-10">
          <div className="flex flex-wrap items-center gap-space-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-wider">
              <span className="material-symbols-outlined text-sm">
                architecture
              </span>
              {data.quizTitle}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-sm">timer</span>
              Tiempo: {timeMin}m {timeSec}s
            </span>
          </div>
          <h1 className="text-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight">
            Revisión Paso a Paso •{' '}
            <span className="text-secondary-fixed">
              {data.summary.correctCount} Correctas
            </span>{' '}
            <span className="text-outline font-normal">/</span>{' '}
            <span className="text-error">{data.summary.wrongCount} Incorrectas</span>
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-3xl">
            Análisis de precisión pedagógica. Revisa la fundamentación teórica
            de cada respuesta y consolida tus fortalezas.
          </p>
        </div>

        <div className="flex items-center gap-space-md bg-surface-container p-space-sm rounded-xl shrink-0 z-10">
          <div className="w-14 h-14 rounded-lg bg-surface-container-highest flex flex-col items-center justify-center">
            <span className="text-headline-md text-secondary leading-none font-bold">
              {data.summary.accuracy.toFixed(0)}%
            </span>
            <span className="font-caption text-caption text-outline">
              Precisión
            </span>
          </div>
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-1 text-tertiary font-label-md text-label-md">
              <span className="material-symbols-outlined text-base">
                military_tech
              </span>
              Rango {data.summary.rank}
            </div>
            <span className="font-caption text-caption text-on-surface-variant">
              {data.summary.totalScore.toLocaleString()} pts
            </span>
          </div>
        </div>
      </div>

      <ReviewMatrix questions={data.questions} />
      <ReviewList questions={data.questions} />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md bg-surface-container p-space-lg rounded-xl shadow-lg">
        <Link
          href={`/resultados/${params.attemptId}`}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md transition-colors w-full sm:w-auto"
        >
          <span className="material-symbols-outlined text-base">
            arrow_back
          </span>
          Volver a Resultados
        </Link>
      </div>
    </div>
  );
}
