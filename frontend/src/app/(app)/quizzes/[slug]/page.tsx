import { notFound } from 'next/navigation';
import { QuizCompetencies } from '@/components/quiz-detail/competencies';
import { QuizHeroHeader } from '@/components/quiz-detail/hero-header';
import { QuizLaunchCard } from '@/components/quiz-detail/launch-card';
import { QuizQuestionPreview } from '@/components/quiz-detail/question-preview';
import { QuizLeaderboard } from '@/components/quiz-detail/quiz-leaderboard';
import { QuizRewardsPenalties } from '@/components/quiz-detail/rewards-penalties';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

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

async function fetchQuiz(slug: string): Promise<Quiz | null> {
  try {
    const res = await fetch(`${API_URL}/quizzes/${slug}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as Quiz;
  } catch {
    return null;
  }
}

async function fetchGlobalRanking() {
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

export default async function QuizDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const [quiz, ranking] = await Promise.all([
    fetchQuiz(params.slug),
    fetchGlobalRanking(),
  ]);

  if (!quiz) {
    notFound();
  }

  return (
    <div className="flex flex-col w-full">
      <QuizHeroHeader quiz={quiz} />

      <div className="w-full px-margin py-space-lg max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg">
            <QuizCompetencies />
            <QuizRewardsPenalties
              xpReward={quiz.xpReward}
              coinReward={quiz.coinReward}
              requiredAccuracy={quiz.requiredAccuracy}
            />
            <QuizQuestionPreview />
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-4 flex flex-col gap-space-lg">
            <QuizLaunchCard
              quizSlug={quiz.slug}
              lives={quiz.lives}
              questionCount={quiz.questionCount}
            />
            <QuizLeaderboard entries={ranking} quizTitle={quiz.title} />
          </div>
        </div>
      </div>
    </div>
  );
}
