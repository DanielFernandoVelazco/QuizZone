'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

const DIFFICULTIES = [
  { value: 'all', label: 'Todos' },
  { value: 'FACIL', label: 'Fácil' },
  { value: 'PRINCIPIANTE', label: 'Principiante' },
  { value: 'INTERMEDIO', label: 'Intermedio' },
  { value: 'DIFICIL', label: 'Difícil' },
  { value: 'EXPERTO', label: 'Experto' },
  { value: 'MAESTRO', label: 'Modo Maestro' },
];

export function CategoriesFilterBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const currentDifficulty = searchParams.get('difficulty') ?? 'all';

  useEffect(() => {
    const currentUrlSearch = searchParams.get('search') ?? '';
    if (currentUrlSearch === search) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (search) params.set('search', search);
      else params.delete('search');
      router.push(`/categorias?${params.toString()}`, { scroll: false });
    }, 400);
    return () => clearTimeout(timer);
  }, [search, searchParams, router]);

  const setDifficulty = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') params.delete('difficulty');
    else params.set('difficulty', value);
    router.push(`/categorias?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-space-md">
      <div className="relative max-w-md">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">
          search
        </span>
        <input
          type="text"
          placeholder="Buscar categorías..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-xl bg-surface-container text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider mr-1">
          Dificultad:
        </span>
        {DIFFICULTIES.map((d) => (
          <button
            key={d.value}
            onClick={() => setDifficulty(d.value)}
            className={`px-3.5 py-1.5 rounded-lg font-label-md text-label-md transition-all ${
              currentDifficulty === d.value
                ? 'bg-primary-container text-on-primary-container shadow-sm'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}
