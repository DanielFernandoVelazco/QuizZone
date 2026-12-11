import { CategoriesFilterBar } from '@/components/catalog/categories-filter-bar';
import { CategoryCard } from '@/components/catalog/category-card';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface SearchParams {
  search?: string;
  difficulty?: string;
}

async function fetchCategories(params: SearchParams) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.difficulty) query.set('difficulty', params.difficulty);
  query.set('pageSize', '50');

  try {
    const res = await fetch(`${API_URL}/categories?${query.toString()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return { data: [], total: 0 };
    const json = await res.json();
    return { data: json.data ?? [], total: json.meta?.total ?? 0 };
  } catch {
    return { data: [], total: 0 };
  }
}

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { data: categories, total } = await fetchCategories(searchParams);

  return (
    <div className="flex flex-col w-full">
      <section className="relative w-full px-margin py-space-xl overflow-hidden">
        <div className="absolute -top-24 -left-20 w-96 h-96 bg-primary-container/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-24 w-80 h-80 bg-tertiary-container/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto flex flex-col gap-space-lg">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-tertiary font-label-sm text-label-sm uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse" />
              Universo de Conocimiento
            </span>
            <span className="font-caption text-caption text-outline">
              | {total} categorías activas
            </span>
          </div>

          <h1 className="text-headline-xl-mobile md:text-headline-xl font-bold tracking-tight text-on-surface">
            Explora por{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Categorías
            </span>
          </h1>
          <p className="text-body-lg text-on-surface-variant max-w-2xl">
            Elige tu especialidad, desbloquea insignias de dominio y compite
            contra mentes brillantes de todo el mundo.
          </p>

          <CategoriesFilterBar />
        </div>
      </section>

      <section className="w-full px-margin pb-space-xl">
        <div className="max-w-7xl mx-auto">
          {categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-surface-container-low rounded-3xl">
              <span className="material-symbols-outlined text-6xl text-outline mb-3">
                search_off
              </span>
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                No se encontraron categorías
              </h3>
              <p className="text-body-sm text-on-surface-variant max-w-md mt-1">
                Prueba ajustando los términos de búsqueda o eliminando filtros.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-lg">
              {categories.map((cat: { id: string; slug: string; name: string; description: string | null; icon: string; color: string; popularity: number; difficultyDefault: string; tags: string[] }) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
