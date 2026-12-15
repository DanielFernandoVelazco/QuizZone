import Link from 'next/link';

interface Entry {
  position: number;
  user: { displayName: string; username: string };
  level: number;
  totalXp: number;
  accuracyAvg: number;
}

const PODIUM_STYLES = {
  1: {
    bg: 'from-amber-500/20 via-surface-container-high to-surface-container',
    ring: 'ring-amber-400/40',
    text: 'text-amber-400',
    medal: '🥇',
    label: '1º Campeón',
    badge: 'bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950',
  },
  2: {
    bg: 'from-slate-400/15 via-surface-container-high to-surface-container',
    ring: 'ring-slate-400/30',
    text: 'text-slate-300',
    medal: '🥈',
    label: '2º Puesto',
    badge: 'bg-slate-300 text-slate-900',
  },
  3: {
    bg: 'from-amber-800/20 via-surface-container-high to-surface-container',
    ring: 'ring-amber-700/30',
    text: 'text-amber-600',
    medal: '🥉',
    label: '3º Puesto',
    badge: 'bg-amber-800 text-amber-100',
  },
} as const;

export function Podium({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) return null;

  const first = entries.find((e) => e.position === 1);
  const second = entries.find((e) => e.position === 2);
  const third = entries.find((e) => e.position === 3);

  const count = entries.length;
  const gridCols =
    count === 1
      ? 'md:grid-cols-1 md:max-w-md md:mx-auto'
      : count === 2
        ? 'md:grid-cols-2'
        : 'md:grid-cols-3';

  return (
    <div className={`grid grid-cols-1 ${gridCols} gap-space-lg items-end`}>
      {second && <PodiumCard entry={second} index={2} />}
      {first && <PodiumCard entry={first} index={1} />}
      {third && <PodiumCard entry={third} index={3} />}
    </div>
  );
}

function PodiumCard({ entry, index }: { entry: Entry; index: 1 | 2 | 3 }) {
  const style = PODIUM_STYLES[index];
  const isFirst = index === 1;

  return (
    <div
      className={`flex flex-col items-center ${isFirst ? 'md:-mt-6' : ''}`}
    >
      <div
        className={`w-full p-space-lg rounded-3xl bg-gradient-to-b ${style.bg} shadow-xl ring-2 ${style.ring} relative flex flex-col items-center text-center ${isFirst ? 'sm:p-space-xl' : ''}`}
      >
        {/* Badge superior */}
        <div
          className={`absolute -top-4 px-4 py-1 rounded-full font-label-md text-label-md font-bold ${style.badge} shadow-lg`}
        >
          {style.medal} {style.label}
        </div>

        {/* Avatar */}
        <div
          className={`relative mt-3 mb-3 ${isFirst ? 'w-24 h-24 md:w-32 md:h-32' : 'w-20 h-20 md:w-24 md:h-24'} rounded-full p-1 bg-gradient-to-br ${style.ring.replace('ring-', 'from-')} to-surface-container-highest shadow-lg`}
        >
          <div className="w-full h-full rounded-full bg-surface-container-highest flex items-center justify-center font-extrabold text-2xl md:text-3xl text-on-surface">
            {entry.user.displayName.charAt(0).toUpperCase()}
          </div>
        </div>

        <p className={`font-label-sm text-label-sm ${style.text} font-bold uppercase tracking-wider`}>
          Nivel {entry.level}
        </p>
                <Link
          href={`/perfil/${entry.user.username}`}
          className={`text-headline-sm font-bold text-on-surface mt-0.5 hover:text-primary transition-colors ${isFirst ? 'md:text-headline-md' : ''}`}
        >
          {entry.user.displayName}
        </Link>
        <p className="font-label-sm text-label-sm text-on-surface-variant">
          @{entry.user.username}
        </p>

        {/* Stats */}
        <div className="w-full mt-space-md grid grid-cols-2 gap-2 bg-surface-container-lowest/60 rounded-xl p-3">
          <div className="flex flex-col items-center">
            <span className="font-caption text-caption text-outline">
              Precisión
            </span>
            <span className="font-label-lg text-label-lg font-bold text-on-surface">
              {entry.accuracyAvg.toFixed(1)}%
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-caption text-caption text-outline">XP</span>
            <span className={`font-label-lg text-label-lg font-bold ${style.text}`}>
              {entry.totalXp.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
