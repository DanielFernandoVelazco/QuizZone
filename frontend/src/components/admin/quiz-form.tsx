'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';

interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
}

interface QuizFormData {
  code: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  categoryId: string;
  difficulty: string;
  mode: string;
  estimatedMinutes: number;
  secondsPerQuestion: number;
  lives: number;
  requiredAccuracy: number;
  xpReward: number;
  coinReward: number;
  status: string;
  version: string;
  season: string;
  isFeatured: boolean;
  tagsInput: string;
}

const DIFFICULTIES = [
  'FACIL',
  'PRINCIPIANTE',
  'INTERMEDIO',
  'DIFICIL',
  'EXPERTO',
  'MAESTRO',
];

const MODES = ['STANDARD', 'BLITZ', 'SURVIVAL', 'DAILY', 'BATTLE'];
const STATUSES = ['DRAFT', 'REVIEW', 'PUBLISHED', 'INACTIVE', 'ARCHIVED'];

interface Props {
  mode: 'create' | 'edit';
  categories: Category[];
  initialData?: Partial<QuizFormData> & { quizSlug?: string };
}

export function QuizForm({ mode, categories, initialData }: Props) {
  const router = useRouter();

  const [form, setForm] = useState<QuizFormData>({
    code: initialData?.code ?? '',
    slug: initialData?.slug ?? '',
    title: initialData?.title ?? '',
    description: initialData?.description ?? '',
    imageUrl: initialData?.imageUrl ?? '',
    categoryId: initialData?.categoryId ?? categories[0]?.id ?? '',
    difficulty: initialData?.difficulty ?? 'INTERMEDIO',
    mode: initialData?.mode ?? 'STANDARD',
    estimatedMinutes: initialData?.estimatedMinutes ?? 10,
    secondsPerQuestion: initialData?.secondsPerQuestion ?? 30,
    lives: initialData?.lives ?? 3,
    requiredAccuracy: initialData?.requiredAccuracy ?? 80,
    xpReward: initialData?.xpReward ?? 300,
    coinReward: initialData?.coinReward ?? 50,
    status: initialData?.status ?? 'DRAFT',
    version: initialData?.version ?? '1.0',
    season: initialData?.season ?? '',
    isFeatured: initialData?.isFeatured ?? false,
    tagsInput: initialData?.tagsInput ?? '',
  });

  const update = <K extends keyof QuizFormData>(
    key: K,
    value: QuizFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        code: form.code.toUpperCase().trim(),
        slug: form.slug.toLowerCase().trim(),
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
        categoryId: form.categoryId,
        difficulty: form.difficulty,
        mode: form.mode,
        estimatedMinutes: Number(form.estimatedMinutes),
        secondsPerQuestion: Number(form.secondsPerQuestion),
        lives: Number(form.lives),
        requiredAccuracy: Number(form.requiredAccuracy),
        xpReward: Number(form.xpReward),
        coinReward: Number(form.coinReward),
        status: form.status,
        version: form.version.trim(),
        season: form.season.trim() || undefined,
        isFeatured: form.isFeatured,
        tags: form.tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (mode === 'create') {
        return api.post('/quizzes', payload);
      } else {
        return api.patch(
          `/quizzes/${initialData?.quizSlug}`,
          payload,
        );
      }
    },
    onSuccess: () => {
      toast.success(
        mode === 'create' ? 'Quiz creado' : 'Quiz actualizado',
      );
      router.push('/admin/quizzes');
      router.refresh();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Error al guardar',
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.slug || !form.title || !form.categoryId) {
      toast.error('Completa los campos obligatorios');
      return;
    }
    mutation.mutate();
  };

  const inputClass =
    'w-full h-10 px-4 rounded-xl bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-sm';
  const labelClass =
    'font-label-md text-label-md text-on-surface mb-1 block';
  const textareaClass =
    'w-full p-3 rounded-xl bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-sm resize-none';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-space-lg">
      {/* Basic info */}
      <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-md">
          Información básica
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
          <div>
            <label className={labelClass}>
              Código * <span className="text-caption text-outline">(ej: JS-2024-MOD)</span>
            </label>
            <input
              type="text"
              value={form.code}
              onChange={(e) => update('code', e.target.value)}
              placeholder="JS-2024-MOD"
              className={inputClass}
              required
              disabled={mode === 'edit'}
            />
            <p className="text-caption text-outline mt-1">
              {mode === 'edit'
                ? 'El código no se puede cambiar'
                : 'MAYÚSCULAS, números y guiones'}
            </p>
          </div>

          <div>
            <label className={labelClass}>
              Slug * <span className="text-caption text-outline">(URL)</span>
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => update('slug', e.target.value)}
              placeholder="es-modern-js"
              className={inputClass}
              required
              disabled={mode === 'edit'}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Título *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Mundo Frontend: JavaScript Moderno"
              className={inputClass}
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Descripción</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Describe de qué trata este quiz..."
              className={textareaClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>URL de imagen (opcional)</label>
            <input
              type="url"
              value={form.imageUrl}
              onChange={(e) => update('imageUrl', e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Config */}
      <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-md">
          Configuración
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
          <div>
            <label className={labelClass}>Categoría *</label>
            <select
              value={form.categoryId}
              onChange={(e) => update('categoryId', e.target.value)}
              className={inputClass + ' cursor-pointer'}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Dificultad</label>
            <select
              value={form.difficulty}
              onChange={(e) => update('difficulty', e.target.value)}
              className={inputClass + ' cursor-pointer'}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Modo de juego</label>
            <select
              value={form.mode}
              onChange={(e) => update('mode', e.target.value)}
              className={inputClass + ' cursor-pointer'}
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Duración estimada (min)</label>
            <input
              type="number"
              min={1}
              max={120}
              value={form.estimatedMinutes}
              onChange={(e) =>
                update('estimatedMinutes', Number(e.target.value))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Segundos por pregunta</label>
            <input
              type="number"
              min={5}
              max={120}
              value={form.secondsPerQuestion}
              onChange={(e) =>
                update('secondsPerQuestion', Number(e.target.value))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Vidas</label>
            <input
              type="number"
              min={1}
              max={10}
              value={form.lives}
              onChange={(e) => update('lives', Number(e.target.value))}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Precisión requerida (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={form.requiredAccuracy}
              onChange={(e) =>
                update('requiredAccuracy', Number(e.target.value))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>XP Recompensa</label>
            <input
              type="number"
              min={0}
              value={form.xpReward}
              onChange={(e) => update('xpReward', Number(e.target.value))}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Monedas Recompensa</label>
            <input
              type="number"
              min={0}
              value={form.coinReward}
              onChange={(e) => update('coinReward', Number(e.target.value))}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-md">
          Publicación y metadatos
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
          <div>
            <label className={labelClass}>Estado</label>
            <select
              value={form.status}
              onChange={(e) => update('status', e.target.value)}
              className={inputClass + ' cursor-pointer'}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Versión</label>
            <input
              type="text"
              value={form.version}
              onChange={(e) => update('version', e.target.value)}
              placeholder="1.0"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Temporada (opcional)</label>
            <input
              type="text"
              value={form.season}
              onChange={(e) => update('season', e.target.value)}
              placeholder="Temporada 4"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              Tags <span className="text-caption text-outline">(separados por coma)</span>
            </label>
            <input
              type="text"
              value={form.tagsInput}
              onChange={(e) => update('tagsInput', e.target.value)}
              placeholder="JavaScript, Frontend, WebDev"
              className={inputClass}
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => update('isFeatured', e.target.checked)}
                className="w-5 h-5 rounded accent-primary"
              />
              <span className="font-label-md text-label-md text-on-surface">
                Destacado (aparece en Home)
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-space-sm">
        <button
          type="button"
          onClick={() => router.push('/admin/quizzes')}
          className="px-5 py-2.5 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest font-label-md text-label-md transition-all"
        >
          Cancelar
        </button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={mutation.isPending}
        >
          <span className="material-symbols-outlined text-lg">save</span>
          <span>
            {mutation.isPending
              ? 'Guardando...'
              : mode === 'create'
                ? 'Crear Quiz'
                : 'Guardar Cambios'}
          </span>
        </Button>
      </div>
    </form>
  );
}
