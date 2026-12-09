import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getFullProfile(userId: string) {
    const [user, stats, recentAttempts, categoryStats, totalBadges] =
      await Promise.all([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            email: true,
            username: true,
            displayName: true,
            bio: true,
            avatarUrl: true,
            role: true,
            isVerified: true,
            isOnline: true,
            createdAt: true,
          },
        }),
        this.prisma.userStats.findUnique({ where: { userId } }),
        this.prisma.attempt.findMany({
          where: {
            userId,
            status: { in: ['COMPLETED', 'TIMEOUT', 'ABANDONED'] },
          },
          orderBy: { finishedAt: 'desc' },
          take: 10,
          include: {
            quiz: {
              select: {
                slug: true,
                title: true,
                category: { select: { slug: true, name: true } },
              },
            },
          },
        }),
        this.prisma.$queryRaw<
          Array<{
            category_slug: string;
            category_name: string;
            category_icon: string;
            accuracy: number;
            attempts: bigint;
          }>
        >`
          SELECT 
            c.slug as category_slug,
            c.name as category_name,
            c.icon as category_icon,
            AVG(a.accuracy)::float as accuracy,
            COUNT(a.id)::bigint as attempts
          FROM "Attempt" a
          INNER JOIN "Quiz" q ON q.id = a."quizId"
          INNER JOIN "Category" c ON c.id = q."categoryId"
          WHERE a."userId" = ${userId}
            AND a.status = 'COMPLETED'
          GROUP BY c.id, c.slug, c.name, c.icon
          ORDER BY accuracy DESC
        `,
        this.prisma.userAchievement.count({
          where: { userId, state: 'UNLOCKED' },
        }),
      ]);

    if (!user) {
      return null;
    }

    return {
      user,
      stats: stats
        ? {
            ...stats,
            totalBadgesUnlocked: totalBadges,
            rankTitle: this.computeRankTitle(stats.level),
            xpProgress: {
              current: stats.currentLevelXp,
              needed: stats.xpToNextLevel,
              percent: Math.round(
                (stats.currentLevelXp / stats.xpToNextLevel) * 100,
              ),
            },
          }
        : null,
      categoryMastery: categoryStats.map((c) => ({
        categorySlug: c.category_slug,
        categoryName: c.category_name,
        categoryIcon: c.category_icon,
        accuracy: Math.round(c.accuracy * 10) / 10,
        masteryLevel: this.getMasteryLevel(c.accuracy),
        attempts: Number(c.attempts),
      })),
      recentMatches: recentAttempts.map((a) => ({
        attemptId: a.id,
        quiz: a.quiz,
        status: a.status,
        rank: a.rank,
        accuracy: a.accuracy,
        totalScore: a.totalScore,
        xpEarned: a.xpEarned,
        isVictory: a.isVictory,
        finishedAt: a.finishedAt,
      })),
    };
  }

  async getKpis(userId: string) {
    const [stats, attempts, uniqueCategories] = await Promise.all([
      this.prisma.userStats.findUnique({ where: { userId } }),
      this.prisma.attempt.findMany({
        where: { userId, status: 'COMPLETED' },
        select: { correctCount: true, timeSpentMs: true },
      }),
      this.prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT q."categoryId")::bigint as count
        FROM "Attempt" a
        INNER JOIN "Quiz" q ON q.id = a."quizId"
        WHERE a."userId" = ${userId} AND a.status = 'COMPLETED'
      `,
    ]);

    if (!stats) {
      return {
        level: 1,
        totalXp: 0,
        pulseCoins: 0,
        achievementPoints: 0,
        streakDays: 0,
        bestStreak: 0,
        accuracyAvg: 0,
        quizzesCompleted: 0,
        quizzesStarted: 0,
        avgTimePerQuestion: 0,
        categoriesPlayed: 0,
        totalCorrectAnswers: 0,
        totalTimePlayedMs: 0,
      };
    }

    const totalCorrect = attempts.reduce(
      (sum, a) => sum + (a.correctCount ?? 0),
      0,
    );
    const totalTime = attempts.reduce(
      (sum, a) => sum + (a.timeSpentMs ?? 0),
      0,
    );

    return {
      level: stats.level,
      totalXp: stats.totalXp,
      pulseCoins: stats.pulseCoins,
      achievementPoints: stats.achievementPoints,
      streakDays: stats.streakDays,
      bestStreak: stats.bestStreak,
      accuracyAvg: Math.round(stats.accuracyAvg * 10) / 10,
      quizzesCompleted: stats.quizzesCompleted,
      quizzesStarted: stats.quizzesStarted,
      avgTimePerQuestion: Math.round(stats.avgTimePerQuestion * 10) / 10,
      categoriesPlayed: Number(uniqueCategories[0]?.count ?? 0),
      totalCorrectAnswers: totalCorrect,
      totalTimePlayedMs: totalTime,
    };
  }

  private computeRankTitle(level: number): string {
    if (level >= 50) return 'Gran Maestro Cósmico';
    if (level >= 30) return 'Leyenda';
    if (level >= 20) return 'Maestro';
    if (level >= 15) return 'Élite';
    if (level >= 10) return 'Veterano';
    if (level >= 5) return 'Aventurero';
    return 'Novato';
  }

  private getMasteryLevel(accuracy: number): string {
    if (accuracy >= 90) return 'Maestro';
    if (accuracy >= 75) return 'Avanzado';
    if (accuracy >= 60) return 'Intermedio';
    return 'Principiante';
  }
}
