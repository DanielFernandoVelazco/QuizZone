'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, ApiError } from '@/lib/api';

interface QuestionOption {
  id: string;
  label: string;
  text: string;
}

interface Question {
  id: string;
  code: string;
  type: string;
  prompt: string;
  codeBlockLanguage: string | null;
  codeBlockContent: string | null;
  difficulty: string;
  options: QuestionOption[];
}

interface AttemptState {
  attemptId: string;
  status: string;
  quizSlug: string;
  quizTitle: string;
  secondsPerQuestion: number;
  totalQuestions: number;
  state: {
    currentIndex: number;
    lives: number;
    streak: number;
    bestStreak: number;
    multiplier: number;
    score: number;
  };
  currentQuestion: Question | null;
}

interface AnswerResponse {
  isCorrect: boolean;
  correctOptionId: string | null;
  scoreDelta: number;
  newScore: number;
  newStreak: number;
  newMultiplier: number;
  livesLeft: number;
  finished: boolean;
  nextQuestion?: Question | null;
}

interface InternalState {
  currentIndex: number;
  lives: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  score: number;
  currentQuestion: Question | null;
  totalQuestions: number;
  secondsPerQuestion: number;
  quizSlug: string;
  quizTitle: string;
}

export function GameplayView({ attemptId }: { attemptId: string }) {
  const router = useRouter();

  const {
    data: initial,
    isLoading,
    error,
  } = useQuery<AttemptState>({
    queryKey: ['attempt', attemptId],
    queryFn: () => api.get<AttemptState>(`/attempts/${attemptId}`),
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const [state, setState] = useState<InternalState | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    correctOptionId: string | null;
  } | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [transitioning, setTransitioning] = useState(false);

  const questionStartRef = useRef<number>(Date.now());
  const selectedRef = useRef<string | null>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);
  useEffect(() => {
    submittedRef.current = submitted;
  }, [submitted]);

  // Redirect si el attempt ya no está en progreso
  useEffect(() => {
    if (initial && initial.status !== 'IN_PROGRESS') {
      router.push(`/resultados/${attemptId}`);
    }
  }, [initial, attemptId, router]);

  // Hidratar estado local
  useEffect(() => {
    if (initial && initial.status === 'IN_PROGRESS' && !state) {
      setState({
        ...initial.state,
        currentQuestion: initial.currentQuestion,
        totalQuestions: initial.totalQuestions,
        secondsPerQuestion: initial.secondsPerQuestion,
        quizSlug: initial.quizSlug,
        quizTitle: initial.quizTitle,
      });
    }
  }, [initial, state]);

  const answerMutation = useMutation({
    mutationFn: (data: {
      questionId: string;
      optionId?: string;
      reactionTimeMs: number;
    }) => api.post<AnswerResponse>(`/attempts/${attemptId}/answer`, data),
    onSuccess: (res) => {
      setFeedback({
        isCorrect: res.isCorrect,
        correctOptionId: res.correctOptionId,
      });
      setTransitioning(true);

      setTimeout(() => {
        if (res.finished) {
          router.push(`/resultados/${attemptId}`);
        } else if (res.nextQuestion && state) {
          setState({
            ...state,
            currentIndex: state.currentIndex + 1,
            lives: res.livesLeft,
            streak: res.newStreak,
            bestStreak: Math.max(state.bestStreak, res.newStreak),
            multiplier: res.newMultiplier,
            score: res.newScore,
            currentQuestion: res.nextQuestion,
          });
          setSelected(null);
          setSubmitted(false);
          setFeedback(null);
          setTransitioning(false);
        }
      }, 1500);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiError ? err.message : 'Error al responder',
      );
      setSubmitted(false);
      submittedRef.current = false;
      setTransitioning(false);
    },
  });

  // Timer
  useEffect(() => {
    if (!state?.currentQuestion) return;

    questionStartRef.current = Date.now();
    setTimeLeft(state.secondsPerQuestion);

    const interval = setInterval(() => {
      const elapsed = (Date.now() - questionStartRef.current) / 1000;
      const remaining = Math.max(0, state.secondsPerQuestion - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 0 && !submittedRef.current) {
        clearInterval(interval);
        if (!submittedRef.current && state.currentQuestion) {
          setSubmitted(true);
          submittedRef.current = true;
          const reactionTimeMs = state.secondsPerQuestion * 1000;
          answerMutation.mutate({
            questionId: state.currentQuestion.id,
            optionId: selectedRef.current ?? undefined,
            reactionTimeMs,
          });
        }
      }
    }, 100);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.currentQuestion?.id]);

  // Keyboard shortcuts (1-4 para seleccionar, Enter para confirmar)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        !state?.currentQuestion ||
        submitted ||
        feedback ||
        transitioning
      ) {
        return;
      }
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (state.currentQuestion.options[idx]) {
          setSelected(state.currentQuestion.options[idx].id);
        }
      } else if (e.key === 'Enter' && selected) {
        handleSubmit(selected);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.currentQuestion?.id, submitted, feedback, selected, transitioning]);

  const handleSubmit = (optionId: string | null) => {
    if (submittedRef.current || !state?.currentQuestion) return;
    setSubmitted(true);
    submittedRef.current = true;

    const reactionTimeMs = Math.min(
      Date.now() - questionStartRef.current,
      state.secondsPerQuestion * 1000,
    );

    answerMutation.mutate({
      questionId: state.currentQuestion.id,
      optionId: optionId ?? undefined,
      reactionTimeMs,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="flex flex-col items-center gap-space-md">
          <span className="material-symbols-outlined text-5xl text-primary animate-spin">
            progress_activity
          </span>
          <p className="text-body-md text-on-surface-variant">
            Preparando la partida...
          </p>
        </div>
      </div>
    );
  }

  if (error || !state?.currentQuestion) {
    return (
      <div className="flex items-center justify-center min-h-[80vh] px-margin">
        <div className="flex flex-col items-center gap-space-md text-center max-w-md">
          <span className="material-symbols-outlined text-6xl text-error">
            error
          </span>
          <h2 className="text-headline-md text-on-surface font-bold">
            No se encontró la partida
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Es posible que el intento haya expirado o ya se haya completado.
          </p>
          <button
            onClick={() => router.push('/quizzes')}
            className="mt-space-md px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-colors"
          >
            Explorar Quizzes
          </button>
        </div>
      </div>
    );
  }

  const q = state.currentQuestion;
  const progressPercent =
    state.totalQuestions > 0
      ? (state.currentIndex / state.totalQuestions) * 100
      : 0;

  const formatTime = (seconds: number) => {
    const s = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const timerColor =
    timeLeft > state.secondsPerQuestion * 0.5
      ? 'text-primary'
      : timeLeft > state.secondsPerQuestion * 0.25
        ? 'text-tertiary'
        : 'text-error';

  const correctOption = feedback?.correctOptionId
    ? q.options.find((o) => o.id === feedback.correctOptionId)
    : null;

  return (
    <div className="w-full max-w-4xl mx-auto px-margin-mobile sm:px-gutter py-space-md flex flex-col gap-space-lg relative">
      {/* HUD */}
      <div className="w-full bg-surface-container-low/95 rounded-xl p-space-md shadow-xl backdrop-blur-md flex flex-col gap-space-sm">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-xs">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
              Fase Activa
            </span>
            <span className="text-outline-variant select-none">•</span>
            <span className="font-label-md text-label-md text-on-surface font-semibold">
              Pregunta{' '}
              <span className="text-primary font-bold">
                {String(state.currentIndex + 1).padStart(2, '0')}
              </span>{' '}
              <span className="text-outline text-body-sm font-normal">
                / {state.totalQuestions}
              </span>
            </span>
          </div>

          {state.streak > 0 && (
            <div className="flex items-center gap-space-xs bg-surface-container-highest/80 px-3 py-1 rounded-full shadow-inner">
              <span className="text-tertiary text-headline-sm leading-none select-none">
                🔥
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-label-sm text-label-sm font-bold text-tertiary tracking-tight">
                  x{state.multiplier.toFixed(1)} RACHA
                </span>
                <span className="font-caption text-caption text-outline">
                  {state.streak} acierto{state.streak !== 1 ? 's' : ''}{' '}
                  {state.streak === 1 ? 'seguido' : 'seguidos'}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-space-md">
            <div className="flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-full">
              {Array.from({ length: Math.max(state.lives, 0) }).map((_, i) => (
                <span
                  key={i}
                  className="material-symbols-outlined text-error text-lg"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  favorite
                </span>
              ))}
              {state.lives === 0 && (
                <span className="material-symbols-outlined text-outline text-lg opacity-40">
                  favorite
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 bg-surface-container-high px-3 py-1 rounded-xl shadow-md">
              <span className="material-symbols-outlined text-primary text-base">
                stars
              </span>
              <span className="font-label-lg text-label-lg font-bold text-primary tracking-tight">
                {state.score.toLocaleString()}
                <span className="font-caption text-caption text-outline-variant font-normal ml-1">
                  PTS
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden relative">
          <div
            className="h-full bg-gradient-to-r from-primary-container via-primary to-tertiary rounded-full transition-all duration-700 ease-out shadow-[0_0_12px_rgba(128,131,255,0.7)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-caption text-outline">
          <span>Avance: {Math.round(progressPercent)}%</span>
          <span
            className={`flex items-center gap-1 font-semibold ${timerColor}`}
          >
            <span className="material-symbols-outlined text-xs">timer</span>
            <span>{formatTime(timeLeft)} restante</span>
          </span>
        </div>
      </div>

      {/* Question card */}
      <div className="w-full bg-surface-container-low rounded-2xl p-space-md sm:p-space-lg shadow-2xl flex flex-col gap-space-md relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-primary/5 rounded-full pointer-events-none blur-2xl" />

        <div className="flex flex-wrap items-center justify-between gap-space-xs">
          <div className="flex items-center gap-space-xs flex-wrap">
            <span className="px-3 py-1 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
              <span className="material-symbols-outlined text-sm">hub</span>
              {state.quizTitle}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm uppercase tracking-wider font-bold">
              {q.difficulty}
            </span>
          </div>
        </div>

        <h1 className="text-headline-md sm:text-headline-lg font-bold text-on-surface leading-tight tracking-tight">
          {q.prompt}
        </h1>

        {q.codeBlockContent && (
          <div className="w-full bg-surface-container-lowest rounded-xl overflow-hidden shadow-inner flex flex-col">
            <div className="px-space-md py-2 bg-surface-container flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-error/70 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary/70 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-primary/70 inline-block" />
                <span className="font-caption text-caption text-outline font-mono ml-2">
                  {q.codeBlockLanguage ?? 'code'}
                </span>
              </div>
            </div>
            <div className="p-space-md font-mono text-body-sm text-on-surface-variant overflow-x-auto leading-relaxed">
              <pre className="m-0">
                <code>{q.codeBlockContent}</code>
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="flex flex-col gap-space-sm">
        {q.options.map((opt) => {
          const isSelected = selected === opt.id;
          const isCorrect = feedback?.correctOptionId === opt.id;
          const isWrongSelected = feedback && isSelected && !isCorrect;
          const showFeedback = !!feedback;

          let className =
            'group w-full text-left rounded-xl p-space-md transition-all duration-200 shadow-lg flex items-start gap-space-md cursor-pointer relative overflow-hidden';

          if (showFeedback) {
            if (isCorrect) {
              className +=
                ' bg-emerald-500/15 ring-2 ring-emerald-400/60 shadow-[0_0_24px_-4px_rgba(16,185,129,0.4)]';
            } else if (isWrongSelected) {
              className += ' bg-error/15 ring-2 ring-error/60';
            } else {
              className += ' bg-surface-container opacity-60';
            }
          } else if (isSelected) {
            className +=
              ' bg-gradient-to-r from-primary-container/15 via-surface-container to-surface-container ring-2 ring-primary/80 shadow-[0_0_24px_-4px_rgba(192,193,255,0.25)]';
          } else {
            className +=
              ' bg-surface-container hover:bg-surface-container-high';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={submitted}
              onClick={() => setSelected(opt.id)}
              className={className}
            >
              <div
                className={`flex-shrink-0 w-11 h-11 rounded-lg font-headline-sm text-headline-sm font-bold flex items-center justify-center shadow-md transition-transform ${
                  isSelected && !showFeedback
                    ? 'bg-primary text-on-primary'
                    : isCorrect
                      ? 'bg-emerald-500 text-white'
                      : isWrongSelected
                        ? 'bg-error text-on-error'
                        : 'bg-surface-container-highest text-on-surface group-hover:scale-105 group-hover:text-primary'
                }`}
              >
                {opt.label}
              </div>

              <div className="flex-1 min-w-0 flex flex-col pt-0.5">
                <span className="text-body-lg font-semibold leading-snug text-on-surface">
                  {opt.text}
                </span>
                {isSelected && !showFeedback && (
                  <span className="font-caption text-caption text-primary mt-1 font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">
                      check_circle
                    </span>
                    Selección actual
                  </span>
                )}
                {showFeedback && isCorrect && (
                  <span className="font-caption text-caption text-emerald-400 mt-1 font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">
                      check_circle
                    </span>
                    Respuesta correcta
                  </span>
                )}
              </div>

              {isSelected && !showFeedback && (
                <div className="flex-shrink-0 pt-1.5 pr-1">
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-on-primary">
                    <span className="material-symbols-outlined text-sm font-bold">
                      done
                    </span>
                  </div>
                </div>
              )}
              {showFeedback && isCorrect && (
                <div className="flex-shrink-0 pt-1.5 pr-1">
                  <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                    <span className="material-symbols-outlined text-sm font-bold">
                      check
                    </span>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`w-full rounded-xl p-space-md shadow-lg flex items-center gap-3 ${
            feedback.isCorrect
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-400/30'
              : 'bg-error-container/40 text-error border border-error/30'
          }`}
        >
          <span className="material-symbols-outlined text-3xl">
            {feedback.isCorrect ? 'check_circle' : 'cancel'}
          </span>
          <div className="flex-1">
            <div className="font-headline-sm font-bold">
              {feedback.isCorrect ? '¡Correcto!' : 'Incorrecto'}
            </div>
            {!feedback.isCorrect && correctOption && (
              <div className="font-body-sm opacity-90">
                La respuesta correcta era{' '}
                <strong>{correctOption.label}</strong>
              </div>
            )}
          </div>
          {transitioning && (
            <span className="material-symbols-outlined text-xl animate-spin">
              progress_activity
            </span>
          )}
        </div>
      )}

      {/* Confirm button */}
      {!feedback && (
        <div className="w-full flex justify-end">
          <button
            type="button"
            disabled={!selected || submitted}
            onClick={() => handleSubmit(selected)}
            className="w-full sm:w-auto px-space-lg py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shadow-[0_0_24px_-2px_rgba(192,193,255,0.4)] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
          >
            <span>{submitted ? 'Enviando...' : 'Confirmar Respuesta'}</span>
            <span className="material-symbols-outlined text-xl">
              {submitted ? 'progress_activity' : 'arrow_forward'}
            </span>
          </button>
        </div>
      )}

      {/* Keyboard hint */}
      <p className="text-center font-caption text-caption text-outline">
        Atajos: <kbd className="px-1.5 py-0.5 bg-surface-container rounded font-mono">1-4</kbd>{' '}
        seleccionar ·{' '}
        <kbd className="px-1.5 py-0.5 bg-surface-container rounded font-mono">Enter</kbd>{' '}
        confirmar
      </p>
    </div>
  );
}
