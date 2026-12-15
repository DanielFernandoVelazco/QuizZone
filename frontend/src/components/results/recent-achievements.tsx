import Link from 'next/link';
import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface Achievement {
  id: string;
  code: string;
  name: string;
  description: string;
  rarity: string;
  icon: string;
  state: string;
  unlockedAt: string | null;
  rewards: { xp: number; coins: number };
}

const RARITY_STYLES: Record<string, { text: string; bg: string }> = {
  LEGENDARY: {
    text: 'text-amber-400',
    bg: 'bg-gradient-to-br from-amber-500/20 to-amber-300/10',
  },
  MYTHIC: { text: 'text-tertiary', bg: 'bg-tertiary/15' },
  EPIC: { text: 'text-primary', bg: 'bg-primary/10' },
  RARE: { text: 'text-secondary', bg: 'bg-secondary/10' },
  COMMON: { text: 'text-emerald-400', bg: 'bg-emerald-500/10' },
};

export async function RecentAchievements() {
  try {
    const res = await fetch(`${API_URL}/achievements`, {
      headers: { cookie: cookies().toString() },
      cache: 'no-store',
    });
    if (!res.ok) return null;

    const all: Achievement[] = await res.json();
    const unlocked = all
      .filter((a) => a.state === 'UNLOCKED' && a.unlockedAt)
      .sort(
        (a, b) =>
          new Date(b.unlockedAt!).getTime() -
          new Date(a.unlockedAt!).getTime(),
      )
      .slice(0, 3);

    if (unlocked.length === 0) return null;

    return (
      <div className="w-full bg-surface-container p-space-lg rounded-xl shadow-xl">
        <div className="flex items-center justify-between mb-space-md">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary text-2xl">
              workspace_premium
            </span>
            <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
              Logros Recientes
            </h3>
          </div>
          <Link
            href="/logros"
            className="font-label-sm text-label-sm text-primary hover:underline flex items-center gap-1"
          >
            Ver todos
            <span className="material-symbols-outlined text-sm">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
          {unlocked.map((a) => {
            const style = RARITY_STYLES[a.rarity] ?? RARITY_STYLES.COMMON;
            return (
              <div
                key={a.id}
                className={`p-space-md rounded-xl ${style.bg} flex items-center gap-space-sm`}
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-surface-container-highest flex items-center justify-center shrink-0 ${style.text}`}
                >
                  <span className="material-symbols-outlined text-2xl">
                    {a.icon}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={`font-label-sm text-label-sm uppercase font-bold ${style.text}`}
                  >
                    {a.rarity}
                  </div>
                  <div className="font-label-md text-on-surface font-bold truncate">
                    {a.name}
                  </div>
                  <div className="font-caption text-caption text-outline truncate">
                    +{a.rewards.xp} XP · +{a.rewards.coins} coins
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
