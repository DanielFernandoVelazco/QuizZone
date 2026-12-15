import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ProfileHero } from '@/components/profile/profile-hero';
import { PublicStatsGrid } from '@/components/profile/public-stats-grid';
import { TopAchievementsShowcase } from '@/components/profile/top-achievements-showcase';
import { PublicMatchHistory } from '@/components/profile/public-match-history';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

interface PublicProfileData {
  user: {
    id: string;
    username: string;
    displayName: string;
    bio: string | null;
    avatarUrl: string | null;
    role: string;
    isVerified: boolean;
    isOnline: boolean;
    createdAt: string;
  };
  stats: {
    level: number;
    totalXp: number;
    currentLevelXp: number;
    xpToNextLevel: number;
    quizzesCompleted: number;
    accuracyAvg: number;
    bestStreak: number;
    pulseCoins: number;
    achievementPoints: number;
    streakDays: number;
    rankTitle: string;
  } | null;
  position: number | null;
  recentMatches: {
    attemptId: string;
    quiz: {
      slug: string;
      title: string;
      category: { slug: string; name: string };
    };
    status: string;
    rank: string | null;
    accuracy: number | null;
    xpEarned: number | null;
    isVictory: boolean | null;
    finishedAt: string | null;
  }[];
  topAchievements: {
    code: string;
    name: string;
    description: string;
    rarity: string;
    icon: string;
    ap: number;
    unlockedAt: string | null;
  }[];
}

async function fetchPublicProfile(
  username: string,
): Promise<PublicProfileData | null> {
  try {
    const res = await fetch(`${API_URL}/users/${username}/stats`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicProfileData;
  } catch {
    return null;
  }
}

async function checkIsOwnProfile(username: string): Promise<boolean> {
  try {
    const cookieHeader = cookies().toString();
    if (!cookieHeader) return false;
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { cookie: cookieHeader },
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const json = await res.json();
    return json.user?.username === username;
  } catch {
    return false;
  }
}

export default async function PublicProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const [data, isOwnProfile] = await Promise.all([
    fetchPublicProfile(params.username),
    checkIsOwnProfile(params.username),
  ]);

  if (!data) {
    notFound();
  }

  return (
    <div className="flex flex-col w-full">
      {isOwnProfile && (
        <div className="w-full px-margin pt-space-md">
          <div className="max-w-7xl mx-auto p-space-sm rounded-xl bg-tertiary-container/20 flex items-center justify-between gap-space-md flex-wrap">
            <span className="text-body-sm text-tertiary flex items-center gap-2">
              <span className="material-symbols-outlined text-base">info</span>
              Estás viendo tu perfil público.
            </span>
            <Link
              href="/perfil"
              className="px-3 py-1.5 rounded-lg bg-surface-container-high text-on-surface font-label-sm text-label-sm hover:bg-surface-bright transition-colors"
            >
              Ir a mi perfil →
            </Link>
          </div>
        </div>
      )}

      <ProfileHero
        user={data.user}
        stats={
          data.stats
            ? {
                level: data.stats.level,
                totalXp: data.stats.totalXp,
                currentLevelXp: data.stats.currentLevelXp,
                xpToNextLevel: data.stats.xpToNextLevel,
                rankTitle: data.stats.rankTitle,
                pulseCoins: data.stats.pulseCoins,
              }
            : null
        }
        isOwnProfile={isOwnProfile}
        position={data.position}
      />

      {data.stats && (
        <section className="w-full px-margin py-space-lg">
          <div className="max-w-7xl mx-auto">
            <PublicStatsGrid stats={data.stats} />
          </div>
        </section>
      )}

      <section className="w-full px-margin py-space-lg">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <div className="lg:col-span-5">
            <TopAchievementsShowcase achievements={data.topAchievements} />
          </div>
          <div className="lg:col-span-7">
            <PublicMatchHistory matches={data.recentMatches} />
          </div>
        </div>
      </section>
    </div>
  );
}
