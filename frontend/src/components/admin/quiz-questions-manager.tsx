'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';

interface QuestionOption {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
  explanation: string | null;
}

interface QuizQuestion {
  order: number;
  points: number;
  question: {
    id: string;
    code: string;
    type: string;
    prompt: string;
    difficulty: string;
    status: string;
    author: { displayName: string; username: string };
    options: QuestionOption[];
  };
}

interface QuizData {
  id: string;
  slug: string;
  title: string;
  code: string;
  questions: QuizQuestion[];
}

interface AllQuestion {
  id: string;
  code: string;
  prompt: string;
  difficulty: string;
}

export function QuizQuestionsManager({ quiz }: { quiz: QuizData }) {
  const router = useRouter();
  const [linking, setLinking] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: allQuestions, isLoading: loadingAll } = useQuery<{
    data: AllQuestion[];
  }>({
    queryKey: ['all-questions-for-link', quiz.slug],
    queryFn: () => api.get('/questions?pageSize=200'),
    enabled: linking,
    staleTime: 30 * 1000,
  });

  const linkMutation = useMutation({
    mutationFn: (questionId: string) =>
      api.post(`/quizzes/${quiz.slug}/questions`, { questionId }),
    onSuccess: () => {
      toast.success('Pregunta vinculada');
      router.refresh();
      setLinking(false);
      setSearchQuery('');
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Error al vincular');
    },
  });

  const unlinkMutation = useMutation({
    mutationFn: (questionId: string) =>
      api.delete(`/quizzes/${quiz.slug}/questions/${questionId}`),
    onSuccess: () => {
      toast.success('Pregunta desvinculada');
      router.refresh();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Error al desvincular',
      );
    },
  });

  const linkedIds = new Set(quiz.questions.map((q) => q.question.id));

  const filteredQuestions = (allQuestions?.data ?? []).filter(
    (q) =>
      !linkedIds.has(q.id) &&
      (searchQuery === '' ||
        q.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.prompt.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  return (
    <div className="flex flex-col gap-space-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-primary-container/20 text-primary font-label-md font-bold">
            {quiz.questions.length} preguntas
          </span>
          <span className="text-body-sm text-on-surface-variant">
            Código: <span className="font-mono">#{quiz.code}</span>
          </span>
        </div>
        <div className="flex gap-space-sm">
          <button
            type="button"
            onClick={() => setLinking(!linking)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-container-highest font-label-md text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-lg">link</span>
            <span>Vincular existente</span>
          </button>
          <Link
            href={`/admin/preguntas/nueva?quizSlug=${quiz.slug}`}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md shadow-[0_0_24px_rgba(192,193,255,0.35)] transition-all"
          >
            <span className="material-symbols-outlined text-lg">add</span>
            <span>Nueva Pregunta</span>
          </Link>
        </div>
      </div>

      {linking && (
        <div className="p-space-lg rounded-2xl bg-surface-container-low shadow-lg">
          <div className="flex items-center justify-between mb-space-md">
            <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
              Vincular pregunta existente
            </h3>
            <button
              onClick={() => setLinking(false)}
              className="p-1.5 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="relative mb-space-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por código o enunciado..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-surface-container text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-inner text-body-sm"
            />
          </div>

          {loadingAll ? (
            <p className="text-center text-body-sm text-outline py-space-md">
              Cargando preguntas...
            </p>
          ) : filteredQuestions.length === 0 ? (
            <p className="text-center text-body-sm text-outline py-space-md">
              {allQuestions?.data.length === linkedIds.size
                ? 'Todas las preguntas ya están vinculadas a este quiz.'
                : 'No hay preguntas que coincidan con la búsqueda.'}
            </p>
          ) : (
            <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
              {filteredQuestions.slice(0, 30).map((q) => (
                <div
                  key={q.id}
                  className="p-space-sm rounded-lg bg-surface-container flex items-center justify-between gap-space-sm"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-caption text-primary font-bold">
                        {q.code}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-surface-container-highest text-caption">
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-body-sm text-on-surface truncate mt-0.5">
                      {q.prompt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => linkMutation.mutate(q.id)}
                    disabled={linkMutation.isPending}
                    className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm hover:bg-primary-container transition-colors shrink-0 disabled:opacity-50"
                  >
                    {linkMutation.isPending ? '...' : 'Vincular'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {quiz.questions.length === 0 ? (
        <div className="rounded-2xl bg-surface-container-low p-space-xl text-center">
          <span className="material-symbols-outlined text-6xl text-outline mb-3">
            help_outline
          </span>
          <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
            Este quiz aún no tiene preguntas
          </h3>
          <p className="text-body-sm text-on-surface-variant mt-1 mb-space-md">
            Crea una nueva o vincula una existente para empezar.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-space-sm">
            <Link
              href={`/admin/preguntas/nueva?quizSlug=${quiz.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-colors"
            >
              <span className="material-symbols-outlined">add</span>
              <span>Crear primera pregunta</span>
            </Link>
            <button
              type="button"
              onClick={() => setLinking(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-container-highest font-label-md text-label-md transition-colors"
            >
              <span className="material-symbols-outlined">link</span>
              <span>Vincular existente</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-space-md">
          {quiz.questions.map((qq, idx) => {
            const q = qq.question;
            return (
              <div
                key={q.id}
                className="p-space-md rounded-2xl bg-surface-container-low shadow-md"
              >
                <div className="flex items-start justify-between gap-4 mb-space-md">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center font-bold text-label-md">
                      {idx + 1}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface-container-highest text-primary font-label-sm text-label-sm font-mono">
                      {q.code}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface-container text-caption">
                      {q.difficulty}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-surface-container text-caption">
                      {q.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Link
                      href={`/admin/preguntas/${q.code}/editar`}
                      className="p-1.5 rounded-lg text-outline hover:text-primary hover:bg-surface-container-high transition-colors"
                      title="Editar"
                    >
                      <span className="material-symbols-outlined text-base">
                        edit
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            `¿Desvincular "${q.code}" de este quiz?\n\nLa pregunta seguirá en el banco pero sin asignación.`,
                          )
                        ) {
                          unlinkMutation.mutate(q.id);
                        }
                      }}
                      disabled={unlinkMutation.isPending}
                      className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-error-container/30 transition-colors disabled:opacity-50"
                      title="Desvincular"
                    >
                      <span className="material-symbols-outlined text-base">
                        link_off
                      </span>
                    </button>
                  </div>
                </div>

                <p className="font-body-md text-on-surface font-medium mb-3">
                  {q.prompt}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {q.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`p-2.5 rounded-lg flex items-start gap-2 ${
                        opt.isCorrect
                          ? 'bg-primary/10 ring-1 ring-primary/30'
                          : 'bg-surface-container'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded flex items-center justify-center text-caption font-bold shrink-0 ${
                          opt.isCorrect
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-highest text-on-surface-variant'
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span className="text-body-sm text-on-surface">
                        {opt.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
