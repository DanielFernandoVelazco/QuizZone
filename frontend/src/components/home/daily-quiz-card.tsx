import Link from 'next/link';

interface Quiz {
  slug: string;
  title: string;
  description: string | null;
  difficulty: string;
  estimatedMinutes: number;
  xpReward: number;
  category: { name: string; icon: string; color: string };
}

export function DailyQuizCard({ quiz }: { quiz: Quiz }) {
  return (
    <section className="w-full px-margin py-space-lg">
      <div className="max-w-7xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-low p-space-lg sm:p-space-xl shadow-2xl">
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-tertiary/15 rounded-full blur-[80px]" />
          <div className="absolute left-1/3 -bottom-24 w-72 h-72 bg-primary/10 rounded-full blur-[70px]" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
            <div className="lg:col-span-7 flex flex-col gap-space-sm">
              <div className="flex flex-wrap items-center gap-space-xs">
                <span className="px-3 py-1 rounded-full bg-tertiary-container/40 text-tertiary font-label-sm text-label-sm uppercase tracking-wider flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">
                    star
                  </span>
                  Quiz Diario Oficial
                </span>
                <span className="px-3 py-1 rounded-full bg-surface-container-highest text-secondary font-label-sm text-label-sm">
                  2x Multiplicador XP
                </span>
              </div>

              <h2 className="text-headline-xl-mobile md:text-headline-xl text-on-surface font-extrabold tracking-tight">
                {quiz.title}
              </h2>

              <p className="text-body-md text-on-surface-variant max-w-xl">
                {quiz.description}
              </p>

              <div className="mt-space-sm flex flex-wrap items-center gap-space-lg">
                <div>
                  <span className="font-caption text-caption text-outline uppercase tracking-wider block mb-1">
                    Dificultad
                  </span>
                  <div className="flex items-center gap-1 text-tertiary font-label-md text-label-md">
                    <span className="material-symbols-outlined text-lg">
                      flash_on
                    </span>
                    <span className="text-on-surface-variant text-xs ml-1 font-normal">
                      {quiz.difficulty}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="font-caption text-caption text-outline uppercase tracking-wider block mb-1">
                    Duración
                  </span>
                  <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
                    ~{quiz.estimatedMinutes} min
                  </span>
                </div>
                <div>
                  <span className="font-caption text-caption text-outline uppercase tracking-wider block mb-1">
                    Recompensa
                  </span>
                  <span className="font-headline-sm text-headline-sm font-bold text-primary">
                    +{quiz.xpReward} XP
                  </span>
                </div>
              </div>

              <div className="pt-space-sm">
                <Link
                  href={`/quizzes/${quiz.slug}`}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-tertiary text-on-tertiary font-label-lg text-label-lg font-bold shadow-[0_0_24px_-2px_rgba(245,158,11,0.5)] hover:scale-105 active:scale-95 transition-all duration-200"
                >
                  <span className="material-symbols-outlined text-xl">
                    play_arrow
                  </span>
                  Comenzar Reto Diario
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative w-full aspect-square max-h-80 lg:max-h-96 rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-surface-container-highest via-surface-container-high to-surface-container">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[120px] text-primary/20 select-none">
                    {quiz.category.icon}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-xl bg-surface-container-highest/90 backdrop-blur-md flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-base">
                        {quiz.category.icon}
                      </span>
                    </div>
                    <div>
                      <div className="font-label-sm text-label-sm text-on-surface font-semibold">
                        {quiz.category.name}
                      </div>
                      <div className="font-caption text-caption text-outline">
                        Categoría
                      </div>
                    </div>
                  </div>
                  <div className="font-headline-sm text-headline-sm text-secondary font-bold">
                    48.2%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
