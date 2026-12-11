import Link from 'next/link';

interface Quiz {
  id: string;
  code: string;
  slug: string;
  title: string;
  description: string | null;
  difficulty: string;
  questionCount: number;
  estimatedMinutes: number;
  xpReward: number;
  playCount: number;
  avgRating: number;
  ratingCount: number;
  isFeatured: boolean;
  category: { name: string; icon: string };
}

const DIFFICULTY_COLORS: Record<string, string> = {
  FACIL: 'bg-emerald-500/15 text-emerald-400',
  PRINCIPIANTE: 'bg-emerald-500/15 text-emerald-400',
  INTERMEDIO: 'bg-tertiary/15 text-tertiary',
  DIFICIL: 'bg-error-container/40 text-error',
  EXPERTO: 'bg-error-container/40 text-error',
  MAESTRO: 'bg-error-container/40 text-error',
};

export function QuizCard({ quiz }: { quiz: Quiz }) {
  const difficultyClass =
    DIFFICULTY_COLORS[quiz.difficulty] ??
    'bg-surface-container-highest text-on-surface-variant';

  const ratings =
    quiz.ratingCount >= 1000
      ? `${(quiz.ratingCount / 1000).toFixed(1)}k`
      : String(quiz.ratingCount);

  return (
    <Link
      href={`/quizzes/${quiz.slug}`}
      className="group flex flex-col justify-between rounded-2xl bg-surface-container-low hover:bg-surface-container transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-1 overflow-hidden"
    >
      <div className="relative h-40 w-full bg-gradient-to-br from-surface-container-highest via-surface-container-high to-surface-container flex items-center justify-center overflow-hidden">
        <span className="material-symbols-outlined text-[100px] text-primary/15 group-hover:scale-110 transition-transform duration-500 select-none">
          {quiz.category.icon}
        </span>
        <div className="absolute top-3 inset-x-3 flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-lg bg-surface-container-lowest/80 backdrop-blur-md text-tertiary font-label-sm text-label-sm font-bold flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">bolt</span>
            +{quiz.xpReward} XP
          </span>
          {quiz.isFeatured && (
            <span className="px-2.5 py-1 rounded-lg bg-tertiary/20 backdrop-blur-md text-tertiary font-label-sm text-label-sm">
              ⭐ Destacado
            </span>
          )}
        </div>
      </div>

      <div className="p-space-lg flex-1 flex flex-col justify-between">
        <div className="space-y-space-sm">
          <div className="flex items-center justify-between">
            <span className="font-caption text-caption text-outline">
              {quiz.category.name}
            </span>
            <span
              className={`px-2 py-0.5 rounded font-label-sm text-label-sm font-semibold ${difficultyClass}`}
            >
              {quiz.difficulty}
            </span>
          </div>

          <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold group-hover:text-primary transition-colors line-clamp-2">
            {quiz.title}
          </h2>

          <div className="flex items-center gap-space-md text-on-surface-variant font-body-sm text-body-sm pt-1">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-outline">
                quiz
              </span>
              <span>{quiz.questionCount} preguntas</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm text-outline">
                schedule
              </span>
              <span>{quiz.estimatedMinutes} min</span>
            </div>
            <div className="flex items-center gap-1 text-tertiary">
              <span className="material-symbols-outlined text-sm">star</span>
              <span className="font-bold text-on-surface">
                {quiz.avgRating.toFixed(1)}
              </span>
              <span className="text-outline text-caption">({ratings})</span>
            </div>
          </div>
        </div>

        <div className="pt-space-lg mt-space-md flex items-center justify-between gap-space-sm">
          <span className="font-caption text-caption text-outline">
            {quiz.playCount.toLocaleString()} jugadas
          </span>
          <span className="py-2 px-4 rounded-xl bg-primary group-hover:bg-primary-container text-on-primary font-label-md text-label-md flex items-center justify-center gap-1.5 transition-all">
            <span>Ver Quiz</span>
            <span className="material-symbols-outlined text-sm">
              arrow_forward
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
