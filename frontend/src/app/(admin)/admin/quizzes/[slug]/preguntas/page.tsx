import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { QuizQuestionsManager } from '@/components/admin/quiz-questions-manager';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function fetchQuizQuestions(slug: string, cookieHeader: string) {
  try {
    const res = await fetch(`${API_URL}/quizzes/${slug}/questions`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
    if (res.status === 401 || res.status === 403) return 'unauthorized';
    if (res.status === 404) return null;
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function QuizQuestionsAdminPage({
  params,
}: {
  params: { slug: string };
}) {
  const cookieHeader = cookies().toString();
  const result = await fetchQuizQuestions(params.slug, cookieHeader);

  if (result === 'unauthorized') {
    redirect(`/login?next=/admin/quizzes/${params.slug}/preguntas&expired=1`);
  }
  if (!result) {
    notFound();
  }

  return (
    <div className="w-full px-margin py-space-xl max-w-5xl mx-auto flex flex-col gap-space-lg">
      <div className="flex items-center gap-space-sm">
        <Link
          href="/admin/quizzes"
          className="p-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div>
          <h1 className="text-headline-lg font-extrabold tracking-tight text-on-surface">
            Preguntas del Quiz
          </h1>
          <p className="text-body-md text-on-surface-variant">{result.title}</p>
        </div>
      </div>

      <QuizQuestionsManager quiz={result} />
    </div>
  );
}
