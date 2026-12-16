import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { QuizForm } from '@/components/admin/quiz-form';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function fetchQuiz(slug: string) {
  try {
    const res = await fetch(`${API_URL}/quizzes/${slug}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchCategories() {
  try {
    const res = await fetch(`${API_URL}/categories?pageSize=100`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

async function checkAdmin(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { cookie: cookies().toString() },
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const json = await res.json();
    return json.user?.role === 'ADMIN' || json.user?.role === 'SUPERUSER';
  } catch {
    return false;
  }
}

export default async function EditarQuizPage({
  params,
}: {
  params: { slug: string };
}) {
  const isAdmin = await checkAdmin();

  if (!isAdmin) {
    redirect(`/login?next=/admin/quizzes/${params.slug}/editar&expired=1`);
  }

  const [quiz, categories] = await Promise.all([
    fetchQuiz(params.slug),
    fetchCategories(),
  ]);

  if (!quiz) {
    notFound();
  }

  const tags = (quiz.tags ?? [])
    .map((t: { tag: { name: string } }) => t.tag.name)
    .join(', ');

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
            Editar Quiz
          </h1>
          <p className="text-body-md text-on-surface-variant">
            {quiz.title} · <span className="font-mono">#{quiz.code}</span>
          </p>
        </div>
      </div>

      <QuizForm
        mode="edit"
        categories={categories}
        initialData={{
          quizSlug: quiz.slug,
          code: quiz.code,
          slug: quiz.slug,
          title: quiz.title,
          description: quiz.description ?? '',
          imageUrl: quiz.imageUrl ?? '',
          categoryId: quiz.category.id,
          difficulty: quiz.difficulty,
          mode: quiz.mode,
          estimatedMinutes: quiz.estimatedMinutes,
          secondsPerQuestion: quiz.secondsPerQuestion,
          lives: quiz.lives,
          requiredAccuracy: quiz.requiredAccuracy,
          xpReward: quiz.xpReward,
          coinReward: quiz.coinReward,
          status: quiz.status,
          version: quiz.version,
          season: quiz.season ?? '',
          isFeatured: quiz.isFeatured,
          tagsInput: tags,
        }}
      />
    </div>
  );
}
