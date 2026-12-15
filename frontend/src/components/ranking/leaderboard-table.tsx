import Link from 'next/link';

interface Entry {
  position: number;
  user: { displayName: string; username: string };
  level: number;
  totalXp: number;
  accuracyAvg: number;
  quizzesCompleted: number;
  bestStreak: number;
  pulseCoins: number;
}

export function LeaderboardTable({
  entries,
  total,
  page,
  totalPages,
}: {
  entries: Entry[];
  total: number;
  page: number;
  totalPages: number;
}) {
  const rest = entries.filter((e) => e.position > 3);

  if (rest.length === 0) {
    return (
      <p className="text-center text-body-sm text-outline py-space-lg">
        No hay más jugadores en esta página.
      </p>
    );
  }

  return (
    <div className="rounded-3xl bg-surface-container-low overflow-hidden shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container font-label-sm text-label-sm uppercase text-outline tracking-wider">
              <th className="py-4 px-4 sm:px-6">Puesto</th>
              <th className="py-4 px-4">Jugador</th>
              <th className="py-4 px-4 hidden md:table-cell text-center">
                Nivel
              </th>
              <th className="py-4 px-4 text-center hidden sm:table-cell">
                Precisión
              </th>
              <th className="py-4 px-4 text-center hidden lg:table-cell">
                Quizzes
              </th>
              <th className="py-4 px-4 text-center hidden md:table-cell">
                Racha
              </th>
              <th className="py-4 px-4 sm:px-6 text-right">Puntaje</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-highest/30 font-body-sm">
            {rest.map((e) => (
              <tr
                key={e.user.username}
                className="hover:bg-surface-container/60 transition-colors"
              >
                <td className="py-3.5 px-4 sm:px-6">
                  <span className="font-headline-sm font-bold text-on-surface">
                    {String(e.position).padStart(2, '0')}
                  </span>
                </td>
                                <td className="py-3.5 px-4">
                  <Link
                    href={`/perfil/${e.user.username}`}
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-9 h-9 rounded-full bg-primary-container/30 text-primary flex items-center justify-center font-bold shrink-0 group-hover:scale-110 transition-transform">
                      {e.user.displayName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-md text-label-md text-on-surface font-semibold truncate group-hover:text-primary transition-colors">
                        {e.user.displayName}
                      </span>
                      <span className="font-caption text-caption text-outline">
                        @{e.user.username}
                      </span>
                    </div>
                  </Link>
                </td>               

                <td className="py-3.5 px-4 hidden md:table-cell text-center">
                  <span className="px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm">
                    Lv {e.level}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-center hidden sm:table-cell">
                  <span className="font-semibold text-on-surface">
                    {e.accuracyAvg.toFixed(1)}%
                  </span>
                </td>
                <td className="py-3.5 px-4 text-center hidden lg:table-cell font-medium text-on-surface-variant">
                  {e.quizzesCompleted}
                </td>
                <td className="py-3.5 px-4 text-center hidden md:table-cell font-bold text-tertiary">
                  🔥 {e.bestStreak}
                </td>
                <td className="py-3.5 px-4 sm:px-6 text-right font-headline-sm font-extrabold text-on-surface">
                  {e.totalXp.toLocaleString()}{' '}
                  <span className="font-caption text-caption text-outline font-normal">
                    XP
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 bg-surface-container flex items-center justify-between text-caption text-outline">
        <span>
          {total} jugadores clasificados · Página {page} de {totalPages}
        </span>
      </div>
    </div>
  );
}
