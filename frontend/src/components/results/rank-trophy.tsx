interface Props {
  result: {
    rank: string;
    accuracy: number;
    correctCount: number;
    totalQuestions: number;
    totalScore: number;
    isVictory: boolean;
  };
}

const RANK_DATA: Record<
  string,
  { label: string; tier: string; color: string }
> = {
  'S+': { label: 'Rango S+', tier: 'TOP 1%', color: 'text-tertiary' },
  S: { label: 'Rango S', tier: 'TOP 5%', color: 'text-primary' },
  A: { label: 'Rango A', tier: 'TOP 15%', color: 'text-secondary' },
  B: { label: 'Rango B', tier: 'TOP 50%', color: 'text-on-surface' },
  C: { label: 'Rango C', tier: 'PRINCIPIANTE', color: 'text-outline' },
};

export function RankTrophy({ result }: Props) {
  const rank = RANK_DATA[result.rank] ?? RANK_DATA['C'];

  return (
    <div className="w-full p-space-lg rounded-xl bg-surface-container relative shadow-xl flex flex-col md:flex-row items-center justify-between gap-space-lg overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary-container/10 via-transparent to-tertiary/10 pointer-events-none" />

      <div className="relative flex items-center justify-center shrink-0">
        <div
          className={`relative w-40 h-40 rounded-full bg-surface-container-highest flex items-center justify-center shadow-[0_0_40px_-5px_rgba(255,185,95,0.4)] ${result.isVictory ? '' : 'opacity-70'}`}
        >
          <div className="w-32 h-32 rounded-full bg-surface-container-low flex flex-col items-center justify-center text-center">
            <span
              className={`material-symbols-outlined text-5xl ${rank.color}`}
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {result.isVictory ? 'emoji_events' : 'sentiment_neutral'}
            </span>
            <span
              className={`font-headline-sm text-headline-sm font-extrabold mt-1 ${rank.color}`}
            >
              {rank.label}
            </span>
          </div>
          <div className="absolute -bottom-2 px-3 py-1 rounded-full bg-tertiary text-on-tertiary font-label-sm text-label-sm shadow-md flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">verified</span>
            <span>{rank.tier}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col text-center md:text-left z-10 w-full">
        <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
          Precisión Final
        </span>

        <div className="grid grid-cols-2 gap-space-md mt-space-md bg-surface-container-low/70 p-space-md rounded-lg">
          <div>
            <span className="font-caption text-caption text-outline uppercase tracking-wider block">
              Puntaje Total
            </span>
            <div className="flex items-baseline justify-center md:justify-start gap-1.5 mt-0.5">
              <span className="text-headline-xl text-primary font-extrabold tracking-tight">
                {result.totalScore.toLocaleString()}
              </span>
              <span className="font-label-sm text-on-surface-variant">pts</span>
            </div>
          </div>
          <div>
            <span className="font-caption text-caption text-outline uppercase tracking-wider block">
              Aciertos
            </span>
            <div className="flex items-baseline justify-center md:justify-start gap-1.5 mt-0.5">
              <span className="text-headline-xl text-tertiary font-extrabold tracking-tight">
                {result.accuracy.toFixed(0)}%
              </span>
              <span className="font-label-sm text-on-surface-variant">
                ({result.correctCount}/{result.totalQuestions})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
