'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

interface CategoryOption {
  slug: string;
  name: string;
}

const DIFFICULTIES = [
  { value: '', label: 'Dificultad: Todas' },
  { value: 'FACIL', label: 'Fácil' },
  { value: 'PRINCIPIANTE', label: 'Principiante' },
  { value: 'INTERMEDIO', label: 'Intermedio' },
  { value: 'DIFICIL', label: 'Difícil' },
  { value: 'EXPERTO', label: 'Experto' },
  { value: 'MAESTRO', label: 'Maestro' },
];

const SORTS = [
  { value: 'createdAt', label: 'Más recientes' },
  { value: 'playCount', label: 'Más populares' },
  { value: 'avgRating', label: 'Mejor valorados' },
  { value: 'title', label: 'Alfabético' },
];

export function QuizzesFilterBar({
  categories,
}: {
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') ?? '');

  const currentCategory = searchParams.get('category') ?? '';
  const currentDifficulty = searchParams.get('difficulty') ?? '';
  const currentSort = searchParams.get('sort') ?? 'createdAt';

  const updateParams = (patch: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null || v === '') params.delete(k);
      else params.set(k, v);
    });
    params.delete('page');
    router.push(`/quizzes?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    const currentUrlSearch = searchParams.get('search') ?? '';
    if (currentUrlSearch === search) return;

    const timer = setTimeout(() => {
      updateParams({ search: search || null });
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-space-sm">
      <div className="relative flex-1">
        <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg">
          search
        </span>
        <input
          type="text"
          placeholder="Buscar por título, tema o código..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-10 pl-11 pr-4 rounded-xl bg-surface-container text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-sm"
        />
      </div>

      <select
        value={currentCategory}
        onChange={(e) => updateParams({ category: e.target.value || null })}
        className="h-10 px-3 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
      >
        <option value="">Todas las categorías</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        value={currentDifficulty}
        onChange={(e) => updateParams({ difficulty: e.target.value || null })}
        className="h-10 px-3 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
      >
        {DIFFICULTIES.map((d) => (
          <option key={d.value} value={d.value}>
            {d.label}
          </option>
        ))}
      </select>

      <select
        value={currentSort}
        onChange={(e) => updateParams({ sort: e.target.value })}
        className="h-10 px-3 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </div>
  );
}
