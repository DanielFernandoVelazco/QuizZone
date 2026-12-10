import { CategoriesGrid } from '@/components/home/categories-grid';
import { DailyQuizCard } from '@/components/home/daily-quiz-card';
import { FinalCTA } from '@/components/home/final-cta';
import { Hero } from '@/components/home/hero';
import { LeaderboardPreview } from '@/components/home/leaderboard-preview';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

async function fetchCategories() {
  try {
    const res = await fetch(`${API_URL}/categories?pageSize=12`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

async function fetchFeaturedQuiz() {
  try {
    const res = await fetch(`${API_URL}/quizzes?isFeatured=true&pageSize=1`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data?.[0] ?? null;
  } catch {
    return null;
  }
}

async function fetchTopRanking() {
  try {
    const res = await fetch(`${API_URL}/ranking?pageSize=5`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [categories, featuredQuiz, ranking] = await Promise.all([
    fetchCategories(),
    fetchFeaturedQuiz(),
    fetchTopRanking(),
  ]);

  return (
    <div className="flex flex-col w-full">
      <Hero />
      {featuredQuiz && <DailyQuizCard quiz={featuredQuiz} />}
      <CategoriesGrid categories={categories} />
      <LeaderboardPreview entries={ranking} />
      <FinalCTA />
    </div>
  );
}
