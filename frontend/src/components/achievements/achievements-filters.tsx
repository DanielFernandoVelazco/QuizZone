'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const CATEGORIES = [
  { value: '', label: 'Todos', icon: 'apps' },
  { value: 'MASTERY', label: 'Maestría', icon: 'workspace_premium' },
  { value: 'SPEED', label: 'Velocidad', icon: 'bolt' },
  { value: 'PROGRESSION', label: 'Progresión', icon: 'trending_up' },
  { value: 'SECRETS', label: 'Secretos', icon: 'mystery' },
];

const STATES = [
  { value: '', label: 'Todos los estados' },
  { value: 'UNLOCKED', label: 'Desbloqueados' },
  { value: 'IN_PROGRESS', label: 'En progreso' },
  { value: 'LOCKED', label: 'Bloqueados' },
];

export function AchievementsFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get('category') ?? '';
  const currentState = searchParams.get('state') ?? '';

  const updateParams = (patch: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(patch).forEach(([k, v]) => {
      if (v === null || v === '') params.delete(k);
      else params.set(k, v);
    });
    router.push(`/logros?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex items-center gap-space-xs overflow-x-auto pb-1 max-w-full">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => updateParams({ category: c.value || null })}
            className={`px-4 py-2 rounded-xl font-label-md text-label-md transition-all shrink-0 flex items-center gap-2 ${
              currentCategory === c.value
                ? 'bg-primary text-on-primary shadow-[0_0_12px_rgba(192,193,255,0.3)]'
                : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-base">{c.icon}</span>
            <span>{c.label}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-space-xs flex-wrap">
        {STATES.map((s) => (
          <button
            key={s.value}
            onClick={() => updateParams({ state: s.value || null })}
            className={`px-3 py-1 rounded-lg font-label-sm text-label-sm transition-colors ${
              currentState === s.value
                ? 'bg-surface-container-highest text-on-surface'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
