'use client';

import { useState } from 'react';

export interface ReviewQuestion {
  order: number;
  questionId: string;
  prompt: string;
  codeBlockLanguage: string | null;
  codeBlockContent: string | null;
  explanation: string | null;
  difficulty: string;
  isCorrect: boolean;
  reactionTimeMs: number;
  timeExpired: boolean;
  selectedOption: { id: string; label: string; text: string } | null;
  correctOption: {
    id: string;
    label: string;
    text: string;
    explanation: string | null;
  } | null;
  options: {
    id: string;
    label: string;
    text: string;
    isCorrect: boolean;
    explanation: string | null;
  }[];
}

export function QuestionReviewCard({
  question: q,
}: {
  question: ReviewQuestion;
}) {
  const [expanded, setExpanded] = useState(!q.isCorrect);
  const reactionSec = (q.reactionTimeMs / 1000).toFixed(1);

  return (
    <div
      id={`q-${q.order}`}
      className={`flex flex-col bg-surface-container-low rounded-xl shadow-lg overflow-hidden scroll-mt-24 ${!q.isCorrect ? 'ring-1 ring-error/30' : ''}`}
    >
      <div
        className={`w-full h-1.5 ${q.isCorrect ? 'bg-secondary' : 'bg-error'}`}
      />

      <div className="p-space-md md:p-space-lg flex flex-col gap-space-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
          <div className="flex flex-wrap items-center gap-space-xs">
            <span
              className={`px-3 py-1 rounded-md font-label-md text-label-md flex items-center gap-1.5 ${
                q.isCorrect
                  ? 'bg-secondary-container/50 text-on-secondary-container'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {q.isCorrect ? 'check_circle' : 'error'}
              </span>
              Pregunta {String(q.order + 1).padStart(2, '0')}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-surface-container text-on-surface-variant font-label-sm text-label-sm">
              {q.difficulty}
            </span>
            {q.timeExpired && (
              <span className="px-2.5 py-1 rounded-md bg-tertiary-container/30 text-tertiary-fixed font-label-sm text-label-sm flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                Tiempo agotado
              </span>
            )}
            <span className="px-2.5 py-1 rounded-md bg-surface-container text-caption text-outline font-mono">
              {reactionSec}s
            </span>
          </div>

          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-label-sm text-primary hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            {expanded ? 'Ocultar detalle' : 'Ver detalle'}
            <span className="material-symbols-outlined text-sm">
              {expanded ? 'expand_less' : 'expand_more'}
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-space-xs">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
            Enunciado
          </span>
          <h3 className="text-headline-sm md:text-headline-md text-on-surface font-semibold leading-relaxed">
            {q.prompt}
          </h3>

          {q.codeBlockContent && (
            <div className="w-full bg-surface-container-lowest rounded-lg overflow-hidden shadow-inner mt-space-xs">
              <div className="px-space-md py-2 bg-surface-container flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-error/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-primary/70" />
                <span className="font-caption text-caption text-outline font-mono ml-2">
                  {q.codeBlockLanguage ?? 'code'}
                </span>
              </div>
              <div className="p-space-md font-mono text-body-sm text-on-surface-variant overflow-x-auto">
                <pre className="m-0">
                  <code>{q.codeBlockContent}</code>
                </pre>
              </div>
            </div>
          )}
        </div>

        {expanded && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
              {q.options.map((opt) => {
                const isCorrect = opt.isCorrect;
                const isSelected = q.selectedOption?.id === opt.id;
                const isWrongSelected = isSelected && !isCorrect;

                let classes = 'bg-surface-container';
                if (isCorrect) {
                  classes =
                    'bg-secondary-container/30 ring-1 ring-secondary/40';
                } else if (isWrongSelected) {
                  classes = 'bg-error-container/40 ring-1 ring-error/40';
                }

                return (
                  <div
                    key={opt.id}
                    className={`p-space-md rounded-xl ${classes} flex items-start gap-space-sm relative overflow-hidden`}
                  >
                    {isCorrect && (
                      <div className="absolute top-0 right-0 px-2.5 py-1 bg-secondary-container text-on-secondary-container font-caption text-caption rounded-bl-lg font-bold">
                        Correcta
                      </div>
                    )}
                    {isWrongSelected && (
                      <div className="absolute top-0 right-0 px-2.5 py-1 bg-error-container text-on-error-container font-caption text-caption rounded-bl-lg font-bold">
                        Tu elección
                      </div>
                    )}
                    <div
                      className={`w-8 h-8 rounded-lg font-headline-sm font-bold flex items-center justify-center shrink-0 ${
                        isCorrect
                          ? 'bg-secondary-container text-on-secondary-container'
                          : isWrongSelected
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-surface-container-highest text-on-surface-variant'
                      }`}
                    >
                      {opt.label}
                    </div>
                    <div className="flex flex-col gap-1 pr-12">
                      <span
                        className={`font-label-lg text-label-lg ${
                          isCorrect
                            ? 'text-secondary-fixed font-bold'
                            : isWrongSelected
                              ? 'text-error font-semibold'
                              : 'text-on-surface-variant font-medium'
                        }`}
                      >
                        {opt.text}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {q.explanation && (
              <div className="flex flex-col bg-surface-container rounded-xl p-space-md shadow-inner">
                <div className="flex items-center gap-space-sm mb-space-sm">
                  <div className="w-10 h-10 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-2xl">
                      psychology
                    </span>
                  </div>
                  <div>
                    <span className="font-label-lg text-label-lg text-on-surface font-bold">
                      Explicación del Experto
                    </span>
                    <span className="font-caption text-caption text-secondary block">
                      Fundamento teórico
                    </span>
                  </div>
                </div>
                <p className="text-body-md text-on-surface-variant leading-relaxed">
                  {q.explanation}
                </p>

                {q.correctOption?.explanation && (
                  <div className="mt-space-md p-space-sm rounded-lg bg-primary/5 border border-primary/20">
                    <span className="font-label-sm text-label-sm text-primary font-bold block mb-1">
                      Por qué {q.correctOption.label} es correcta:
                    </span>
                    <p className="text-body-sm text-on-surface-variant">
                      {q.correctOption.explanation}
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
