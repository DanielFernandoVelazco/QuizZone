'use client';

import { useState } from 'react';
import { QuestionReviewCard, type ReviewQuestion } from './question-review-card';

type Filter = 'all' | 'correct' | 'wrong';

export function ReviewList({ questions }: { questions: ReviewQuestion[] }) {
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = questions.filter((q) => {
    if (filter === 'correct') return q.isCorrect;
    if (filter === 'wrong') return !q.isCorrect;
    return true;
  });

  const correctCount = questions.filter((q) => q.isCorrect).length;
  const wrongCount = questions.length - correctCount;

  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm bg-surface-container-lowest rounded-xl p-space-sm">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-surface-container rounded-lg">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-md font-label-md text-label-md transition-all ${
              filter === 'all'
                ? 'bg-surface-container-highest text-on-surface shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Todas ({questions.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('correct')}
            className={`px-3 py-1.5 rounded-md font-label-md text-label-md transition-all ${
              filter === 'correct'
                ? 'bg-secondary-container/40 text-secondary-fixed shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Correctas ({correctCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('wrong')}
            className={`px-3 py-1.5 rounded-md font-label-md text-label-md transition-all flex items-center gap-1 ${
              filter === 'wrong'
                ? 'bg-error-container/40 text-error shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {wrongCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-error" />
            )}
            Incorrectas ({wrongCount})
          </button>
        </div>

        <span className="font-caption text-caption text-outline">
          Mostrando {filtered.length} de {questions.length}
        </span>
      </div>

      <div className="flex flex-col gap-space-lg">
        {filtered.length === 0 ? (
          <div className="text-center py-space-xl bg-surface-container-lowest rounded-xl">
            <span className="material-symbols-outlined text-5xl text-outline mb-3">
              inbox
            </span>
            <p className="text-body-md text-on-surface-variant">
              No hay preguntas en esta categoría.
            </p>
          </div>
        ) : (
          filtered.map((q) => (
            <QuestionReviewCard key={q.order} question={q} />
          ))
        )}
      </div>
    </div>
  );
}
