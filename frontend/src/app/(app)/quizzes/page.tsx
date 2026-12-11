import Link from 'next/link';
import { QuizCard } from '@/components/catalog/quiz-card';
import { QuizzesFilterBar } from '@/components/catalog/quizzes-filter-bar';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface SearchParams {
  search?: string;
  category?: string;
  difficulty?: string;
  sort?: string;
  page?: string;
}

interface Quiz {
  id: string;
  code: string;
  slug: string;
  title: string;
  description: string | null;
  difficulty: string;
  questionCount: number;
  estimatedMinutes: number;
  xpReward: number;
  playCount: number;
  avgRating: number;
  ratingCount: number;
  isFeatured: boolean;
  category: { name: string; icon: string };
}

async function fetchQuizzes(params: SearchParams) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.category) query.set('categorySlug', params.category);
  if (params.difficulty) query.set('difficulty', params.difficulty);
  if (params.sort) query.set('sort', params.sort);
  query.set('page', params.page ?? '1');
  query.set('pageSize', '12');

  try {
    const res = await fetch(`${API_URL}/quizzes?${query.toString()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return { data: [], meta: { page: 1, totalPages: 1, total: 0 } };
    return await res.json();
  } catch {
    return { data: [], meta: { page: 1, totalPages: 1, total: 0 } };
  }
}

async function fetchCategories() {
  try {
    const res = await fetch(`${API_URL}/categories?pageSize=50`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

export default async function QuizzesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [quizzes, categories] = await Promise.all([
    fetchQuizzes(searchParams),
    fetchCategories(),
  ]);

  const page = Number(searchParams.page ?? '1');
  const totalPages = quizzes.meta?.totalPages ?? 1;

  const buildPageUrl = (newPage: number) => {
    const params = new URLSearchParams();
    if (searchParams.search) params.set('search', searchParams.search);
    if (searchParams.category) params.set('category', searchParams.category);
    if (searchParams.difficulty)
      params.set('difficulty', searchParams.difficulty);
    if (searchParams.sort) params.set('sort', searchParams.sort);
    params.set('page', String(newPage));
    return `/quizzes?${params.toString()}`;
  };

  return (
    <div className="flex flex-col w-full">
      <section className="relative w-full px-margin py-space-xl overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-96 h-96 bg-primary-container/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-48 right-12 w-80 h-80 bg-tertiary-container/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto flex flex-col gap-space-lg">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">bolt</span>
              MODO TEMPORADA ACTIVA
            </span>
            <span className="text-outline font-label-sm text-label-sm">•</span>
            <span className="text-outline font-label-sm text-label-sm uppercase tracking-wider">
              Catálogo Global
            </span>
          </div>

          <div>
            <h1 className="text-headline-xl-mobile md:text-headline-xl font-extrabold tracking-tight text-on-surface">
              Explorador de Quizzes
            </h1>
            <p className="text-body-md text-on-surface-variant mt-2">
              {quizzes.meta?.total ?? 0} quizzes disponibles. Pon a prueba tu
              agilidad mental y compite en tiempo real.
            </p>
          </div>

          <QuizzesFilterBar categories={categories} />
        </div>
      </section>

      <section className="w-full px-margin pb-space-xl">
        <div className="max-w-7xl mx-auto">
          {quizzes.data.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-surface-container-low rounded-3xl">
              <span className="material-symbols-outlined text-6xl text-outline mb-3">
                search_off
              </span>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                No se encontraron quizzes
              </h3>
              <p className="text-body-sm text-on-surface-variant max-w-md mt-1">
                Prueba ajustando los filtros o la búsqueda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-lg">
              {quizzes.data.map((quiz: Quiz) => (
                <QuizCard key={quiz.id} quiz={quiz} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-space-xl">
              <Link
                href={buildPageUrl(Math.max(1, page - 1))}
                className={`px-4 py-2 rounded-lg font-label-md text-label-md transition-colors ${
                  page === 1
                    ? 'bg-surface-container text-outline pointer-events-none opacity-50'
                    : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                }`}
              >
                ← Anterior
              </Link>
              <span className="px-4 py-2 font-label-md text-label-md text-on-surface">
                Página {page} de {totalPages}
              </span>
              <Link
                href={buildPageUrl(Math.min(totalPages, page + 1))}
                className={`px-4 py-2 rounded-lg font-label-md text-label-md transition-colors ${
                  page === totalPages
                    ? 'bg-surface-container text-outline pointer-events-none opacity-50'
                    : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
                }`}
              >
                Siguiente →
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
