import Link from 'next/link';

interface Quiz {
  id: string;
  code: string;
  slug: string;
  title: string;
  description: string | null;
  difficulty: string;
  mode: string;
  questionCount: number;
  estimatedMinutes: number;
  secondsPerQuestion: number;
  lives: number;
  requiredAccuracy: number;
  xpReward: number;
  coinReward: number;
  version: string;
  playCount: number;
  avgRating: number;
  ratingCount: number;
  category: { name: string; slug: string; icon: string; color: string };
  author: { displayName: string; username: string; isVerified: boolean } | null;
}

const DIFFICULTY_LABEL: Record<string, string> = {
  FACIL: 'Fácil',
  PRINCIPIANTE: 'Principiante',
  INTERMEDIO: 'Intermedio',
  DIFICIL: 'Difícil',
  EXPERTO: 'Avanzado',
  MAESTRO: 'Modo Maestro',
};

export function QuizHeroHeader({ quiz }: { quiz: Quiz }) {
  return (
    <div className="w-full px-margin py-space-lg max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between text-body-sm text-outline mb-space-md">
        <div className="flex items-center gap-space-xs flex-wrap">
          <Link
            href="/quizzes"
            className="hover:text-primary transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            <span>Explorar Quizzes</span>
          </Link>
          <span>/</span>
          <Link
            href={`/quizzes?category=${quiz.category.slug}`}
            className="text-on-surface-variant hover:text-primary transition-colors"
          >
            {quiz.category.name}
          </Link>
          <span>/</span>
          <span className="text-on-surface truncate max-w-xs">
            {quiz.title}
          </span>
        </div>
      </div>

      {/* Hero Card */}
      <div className="relative w-full rounded-2xl bg-surface-container-low overflow-hidden shadow-xl p-space-md sm:p-space-lg">
        <div className="absolute inset-0 bg-gradient-to-r from-surface-container-lowest/90 via-surface-container-low/85 to-transparent pointer-events-none z-0" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
          <div className="flex flex-col gap-space-xs max-w-3xl">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-space-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/40 text-secondary font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-sm">
                  terminal
                </span>
                {quiz.category.name}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-container/30 text-tertiary font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-sm">
                  local_fire_department
                </span>
                {DIFFICULTY_LABEL[quiz.difficulty] ?? quiz.difficulty}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-sm">
                  schedule
                </span>
                ~{quiz.estimatedMinutes} min
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-sm">group</span>
                {quiz.playCount.toLocaleString()} jugadas
              </span>
            </div>

            {/* Title */}
            <h1 className="text-headline-xl-mobile md:text-headline-xl text-on-surface tracking-tight leading-tight mt-space-xs">
              {quiz.title}
            </h1>

            {/* Description */}
            <p className="text-body-lg text-on-surface-variant leading-relaxed">
              {quiz.description}
            </p>

            {/* Quick metrics */}
            <div className="flex flex-wrap items-center gap-space-lg pt-space-xs">
              {[
                {
                  icon: 'help',
                  value: `${quiz.questionCount} Preguntas`,
                  sub: 'Opción múltiple',
                  color: 'text-primary',
                },
                {
                  icon: 'timer',
                  value: `${quiz.secondsPerQuestion}s / Reactivo`,
                  sub: 'Control dinámico',
                  color: 'text-tertiary',
                },
                {
                  icon: 'favorite',
                  value: `${quiz.lives} Vidas`,
                  sub: 'Tolerancia de fallo',
                  color: 'text-error',
                },
                {
                  icon: 'verified',
                  value: `${quiz.requiredAccuracy}% Requerido`,
                  sub: 'Para certificar',
                  color: 'text-secondary',
                },
              ].map((m) => (
                <div key={m.value} className="flex items-center gap-space-xs">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center">
                    <span
                      className={`material-symbols-outlined text-xl ${m.color}`}
                    >
                      {m.icon}
                    </span>
                  </div>
                  <div>
                    <div className="font-label-lg text-label-lg text-on-surface">
                      {m.value}
                    </div>
                    <div className="font-caption text-caption text-outline">
                      {m.sub}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Emblem */}
          <div className="shrink-0 flex items-center justify-center self-center">
            <div className="relative w-44 h-44 rounded-2xl bg-surface-container-highest flex items-center justify-center shadow-[0_0_35px_-5px_rgba(192,193,255,0.25)] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-secondary-container/40 via-transparent to-primary/20" />
              <span className="material-symbols-outlined text-[100px] text-primary drop-shadow-[0_0_15px_rgba(192,193,255,0.5)] relative z-10 select-none">
                {quiz.category.icon}
              </span>
              <div className="absolute bottom-2.5 px-3 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur text-primary font-label-sm text-label-sm">
                v{quiz.version} Oficial
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
