'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';

interface Quiz {
  id: string;
  code: string;
  slug: string;
  title: string;
  status: string;
  difficulty: string;
  questionCount: number;
  playCount: number;
  category: { name: string; icon: string };
}

interface Props {
  published: Quiz[];
  draft: Quiz[];
  archived: Quiz[];
}

type Tab = 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';

export function QuizzesAdminTable({ published, draft, archived }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('PUBLISHED');

  const list = tab === 'PUBLISHED' ? published : tab === 'DRAFT' ? draft : archived;

  const act = async (action: () => Promise<unknown>, successMsg: string) => {
    try {
      await action();
      toast.success(successMsg);
      router.refresh();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Error';
      toast.error(msg);
    }
  };

  return (
    <div className="flex flex-col gap-space-md">
      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-surface-container rounded-xl w-fit">
        {[
          { key: 'PUBLISHED', label: 'Publicados', count: published.length },
          { key: 'DRAFT', label: 'Borradores', count: draft.length },
          { key: 'ARCHIVED', label: 'Archivados', count: archived.length },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as Tab)}
            className={`px-4 py-2 rounded-lg font-label-md text-label-md transition-all flex items-center gap-2 ${tab === t.key
              ? 'bg-surface-container-highest text-on-surface shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
              }`}
          >
            {t.label}
            <span className="px-1.5 py-0.5 rounded-full bg-surface-container-highest text-caption font-caption">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      {list.length === 0 ? (
        <div className="rounded-2xl bg-surface-container-low p-space-xl text-center">
          <span className="material-symbols-outlined text-6xl text-outline">
            inbox
          </span>
          <p className="text-body-sm text-on-surface-variant mt-3">
            No hay quizzes en esta categoría.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-surface-container-low overflow-hidden shadow-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container font-label-sm text-label-sm uppercase text-outline tracking-wider">
                <th className="py-3 px-4">Quiz</th>
                <th className="py-3 px-4 hidden md:table-cell">Categoría</th>
                <th className="py-3 px-4 hidden lg:table-cell text-center">
                  Preguntas
                </th>
                <th className="py-3 px-4 text-center">Dificultad</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-highest/30 text-body-sm">
              {list.map((quiz) => (
                <tr
                  key={quiz.id}
                  className="hover:bg-surface-container/60 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex flex-col">
                      <Link
                        href={`/quizzes/${quiz.slug}`}
                        className="font-label-md text-on-surface font-semibold hover:text-primary transition-colors"
                      >
                        {quiz.title}
                      </Link>
                      <span className="font-caption text-caption text-outline font-mono">
                        #{quiz.code}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 hidden md:table-cell">
                    <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                      {quiz.category.name}
                    </span>
                  </td>
                  <td className="py-3 px-4 hidden lg:table-cell text-center font-medium text-on-surface-variant">
                    {quiz.questionCount}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="px-2 py-0.5 rounded bg-surface-container text-caption">
                      {quiz.difficulty}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/quizzes/${quiz.slug}/editar`}
                        className="p-1.5 rounded-lg text-outline hover:text-primary hover:bg-surface-container-high transition-colors"
                        title="Editar"
                      >
                        <span className="material-symbols-outlined text-base">
                          edit
                        </span>
                      </Link>
                      <Link
                        href={`/admin/quizzes/${quiz.slug}/preguntas`}
                        className="p-1.5 rounded-lg text-outline hover:text-secondary hover:bg-surface-container-high transition-colors"
                        title="Gestionar preguntas"
                      >
                        <span className="material-symbols-outlined text-base">
                          help
                        </span>
                      </Link>
                      {tab === 'PUBLISHED' && (
                        <button
                          onClick={() =>
                            act(
                              () =>
                                api.post(`/quizzes/${quiz.slug}/unpublish`),
                              'Quiz despublicado',
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm transition-colors"
                        >
                          Despublicar
                        </button>
                      )}
                      {tab === 'DRAFT' && (
                        <button
                          onClick={() =>
                            act(
                              () =>
                                api.post(`/quizzes/${quiz.slug}/publish`),
                              'Quiz publicado',
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm hover:bg-primary-container transition-colors"
                        >
                          Publicar
                        </button>
                      )}
                      {tab !== 'ARCHIVED' && (
                        <button
                          onClick={() =>
                            act(
                              () => api.delete(`/quizzes/${quiz.slug}`),
                              'Quiz archivado',
                            )
                          }
                          className="p-1.5 rounded-lg text-error hover:bg-error-container/30 transition-colors"
                          title="Archivar"
                        >
                          <span className="material-symbols-outlined text-base">
                            archive
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
