'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';

interface Option {
  label: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
}

interface QuestionFormData {
  code: string;
  type: string;
  prompt: string;
  codeBlockLanguage: string;
  codeBlockContent: string;
  explanation: string;
  difficulty: string;
  options: Option[];
}

const TYPES = ['MCQ_4', 'TRUE_FALSE', 'CODE_SNIPPET', 'ORDER'];
const DIFFICULTIES = [
  'FACIL',
  'PRINCIPIANTE',
  'INTERMEDIO',
  'DIFICIL',
  'EXPERTO',
  'MAESTRO',
];

const DEFAULT_OPTIONS: Option[] = [
  { label: 'A', text: '', isCorrect: false, explanation: '' },
  { label: 'B', text: '', isCorrect: false, explanation: '' },
  { label: 'C', text: '', isCorrect: false, explanation: '' },
  { label: 'D', text: '', isCorrect: false, explanation: '' },
];

interface Props {
  mode: 'create' | 'edit';
  quizSlug?: string;
  quizTitle?: string;
  initialData?: Partial<QuestionFormData> & { questionCode?: string };
}

export function QuestionForm({
  mode,
  quizSlug,
  quizTitle,
  initialData,
}: Props) {
  const router = useRouter();

  const [form, setForm] = useState<QuestionFormData>({
    code: initialData?.code ?? '',
    type: initialData?.type ?? 'MCQ_4',
    prompt: initialData?.prompt ?? '',
    codeBlockLanguage: initialData?.codeBlockLanguage ?? '',
    codeBlockContent: initialData?.codeBlockContent ?? '',
    explanation: initialData?.explanation ?? '',
    difficulty: initialData?.difficulty ?? 'INTERMEDIO',
    options: initialData?.options ?? DEFAULT_OPTIONS,
  });

  const update = <K extends keyof QuestionFormData>(
    key: K,
    value: QuestionFormData[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateOption = (idx: number, patch: Partial<Option>) => {
    const next = form.options.map((o, i) =>
      i === idx ? { ...o, ...patch } : o,
    );
    setForm((prev) => ({ ...prev, options: next }));
  };

  const setCorrect = (idx: number) => {
    const next = form.options.map((o, i) => ({
      ...o,
      isCorrect: i === idx,
    }));
    setForm((prev) => ({ ...prev, options: next }));
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        code: form.code.toUpperCase().trim(),
        type: form.type,
        prompt: form.prompt.trim(),
        codeBlockLanguage: form.codeBlockLanguage.trim() || undefined,
        codeBlockContent: form.codeBlockContent.trim() || undefined,
        explanation: form.explanation.trim() || undefined,
        difficulty: form.difficulty,
        options: form.options
          .filter((o) => o.text.trim())
          .map((o) => ({
            label: o.label,
            text: o.text.trim(),
            isCorrect: o.isCorrect,
            explanation: o.explanation.trim() || undefined,
          })),
      };

      if (mode === 'create') {
        const created = await api.post<{ id: string }>('/questions', payload);

        if (quizSlug && created?.id) {
          await api.post(`/quizzes/${quizSlug}/questions`, {
            questionId: created.id,
          });
        }
      } else {
        await api.patch(`/questions/${initialData?.questionCode}`, payload);
      }
    },
    onSuccess: () => {
      toast.success(
        mode === 'create'
          ? quizSlug
            ? 'Pregunta creada y vinculada'
            : 'Pregunta creada'
          : 'Pregunta actualizada',
      );
      if (quizSlug) {
        router.push(`/admin/quizzes/${quizSlug}/preguntas`);
      } else {
        router.push('/admin/preguntas');
      }
      router.refresh();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.code || !form.prompt) {
      toast.error('Completa código y enunciado');
      return;
    }

    const validOptions = form.options.filter((o) => o.text.trim());
    if (validOptions.length < 2) {
      toast.error('Debe haber al menos 2 opciones');
      return;
    }

    const correctCount = validOptions.filter((o) => o.isCorrect).length;
    if (correctCount !== 1) {
      toast.error('Debe haber exactamente 1 opción correcta');
      return;
    }

    mutation.mutate();
  };

  const inputClass =
    'w-full h-10 px-4 rounded-xl bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-sm';
  const labelClass =
    'font-label-md text-label-md text-on-surface mb-1 block';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-space-lg">
      {quizTitle && (
        <div className="p-space-sm rounded-xl bg-tertiary-container/20 flex items-center gap-2">
          <span className="material-symbols-outlined text-tertiary">
            info
          </span>
          <span className="text-body-sm text-tertiary">
            Pregunta vinculada al quiz: <strong>{quizTitle}</strong>
          </span>
        </div>
      )}

      <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-md">
          Identificación
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
          <div>
            <label className={labelClass}>
              Código *{' '}
              <span className="text-caption text-outline">
                (ej: JS-Q-001)
              </span>
            </label>
            <input
              type="text"
              value={form.code}
              onChange={(e) => update('code', e.target.value)}
              placeholder="JS-Q-001"
              className={inputClass}
              required
              disabled={mode === 'edit'}
            />
          </div>

          <div>
            <label className={labelClass}>Tipo</label>
            <select
              value={form.type}
              onChange={(e) => update('type', e.target.value)}
              className={inputClass + ' cursor-pointer'}
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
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
        </div>
      </div>

      <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-md">
          Enunciado
        </h2>

        <div className="flex flex-col gap-space-md">
          <div>
            <label className={labelClass}>Pregunta *</label>
            <textarea
              rows={3}
              value={form.prompt}
              onChange={(e) => update('prompt', e.target.value)}
              placeholder="¿Cuál es la diferencia principal entre...?"
              className="w-full p-3 rounded-xl bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-md resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            <div>
              <label className={labelClass}>
                Lenguaje{' '}
                <span className="text-caption text-outline">(opcional)</span>
              </label>
              <input
                type="text"
                value={form.codeBlockLanguage}
                onChange={(e) =>
                  update('codeBlockLanguage', e.target.value)
                }
                placeholder="javascript, python..."
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Código{' '}
                <span className="text-caption text-outline">(opcional)</span>
              </label>
              <textarea
                rows={3}
                value={form.codeBlockContent}
                onChange={(e) => update('codeBlockContent', e.target.value)}
                placeholder="const x = 1;"
                className="w-full p-3 rounded-xl bg-surface-container text-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-sm resize-none"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Explicación{' '}
              <span className="text-caption text-outline">
                (para revisión pedagógica)
              </span>
            </label>
            <textarea
              rows={2}
              value={form.explanation}
              onChange={(e) => update('explanation', e.target.value)}
              placeholder="Fundamento teórico de la respuesta..."
              className="w-full p-3 rounded-xl bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-sm resize-none"
            />
          </div>
        </div>
      </div>

      <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-md">
          Opciones
        </h2>
        <p className="text-caption text-caption text-outline mb-space-md">
          Marca el radio de la opción correcta. Al menos 2 opciones con texto.
        </p>

        <div className="flex flex-col gap-space-sm">
          {form.options.map((opt, idx) => (
            <div
              key={opt.label}
              className={`p-space-md rounded-xl flex items-start gap-space-sm transition-colors ${opt.isCorrect
                ? 'bg-primary/10 ring-1 ring-primary/30'
                : 'bg-surface-container'
                }`}
            >
              <div className="pt-2">
                <input
                  type="radio"
                  name="correct_option"
                  checked={opt.isCorrect}
                  onChange={() => setCorrect(idx)}
                  className="w-4 h-4 accent-primary cursor-pointer"
                />
              </div>

              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold shrink-0 ${opt.isCorrect
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-highest text-on-surface-variant'
                  }`}
              >
                {opt.label}
              </div>

              <div className="flex-1 flex flex-col gap-2">
                <input
                  type="text"
                  value={opt.text}
                  onChange={(e) => updateOption(idx, { text: e.target.value })}
                  placeholder={`Texto de la opción ${opt.label}`}
                  className="w-full h-9 px-3 rounded-lg bg-surface-container-lowest text-on-surface focus:outline-none focus:ring-1 focus:ring-primary shadow-inner text-body-sm"
                />
                <input
                  type="text"
                  value={opt.explanation}
                  onChange={(e) =>
                    updateOption(idx, { explanation: e.target.value })
                  }
                  placeholder="Explicación de esta opción (opcional)"
                  className="w-full h-8 px-3 rounded-lg bg-surface-container-high/50 text-outline focus:text-on-surface focus:outline-none focus:ring-1 focus:ring-outline text-caption"
                />
              </div>

              {opt.isCorrect && (
                <div className="pt-2 shrink-0">
                  <span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">
                      check_circle
                    </span>
                    Correcta
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-space-sm">
        <button
          type="button"
          onClick={() => {
            if (quizSlug) {
              router.push(`/admin/quizzes/${quizSlug}/preguntas`);
            } else {
              router.push('/admin/preguntas');
            }
          }}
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
                ? 'Crear Pregunta'
                : 'Guardar Cambios'}
          </span>
        </Button>
      </div>
    </form>
  );
}
