import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const RANKING_USER_SELECT = {
  id: true,
  username: true,
  displayName: true,
  avatarUrl: true,
  isVerified: true,
  isOnline: true,
  role: true,
} as const;

@Injectable()
export class RankingService {
  constructor(private readonly prisma: PrismaService) {}

  async global(page = 1, pageSize = 50) {
    const [entries, total] = await Promise.all([
      this.prisma.userStats.findMany({
        orderBy: [{ totalXp: 'desc' }, { accuracyAvg: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { user: { select: RANKING_USER_SELECT } },
      }),
      this.prisma.userStats.count(),
    ]);

    return {
      data: entries.map((e, idx) => ({
        position: (page - 1) * pageSize + idx + 1,
        user: e.user,
        level: e.level,
        totalXp: e.totalXp,
        accuracyAvg: e.accuracyAvg,
        quizzesCompleted: e.quizzesCompleted,
        bestStreak: e.bestStreak,
        pulseCoins: e.pulseCoins,
      })),
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async getMyPosition(userId: string) {
    const myStats = await this.prisma.userStats.findUnique({
      where: { userId },
      include: { user: { select: RANKING_USER_SELECT } },
    });

    if (!myStats) {
      return {
        position: null,
        user: null,
        totalXp: 0,
        message: 'Aún no tienes estadísticas. Juega tu primer quiz.',
      };
    }

    const higherCount = await this.prisma.userStats.count({
      where: {
        OR: [
          { totalXp: { gt: myStats.totalXp } },
          {
            totalXp: myStats.totalXp,
            accuracyAvg: { gt: myStats.accuracyAvg },
          },
        ],
      },
    });

    return {
      position: higherCount + 1,
      user: myStats.user,
      level: myStats.level,
      totalXp: myStats.totalXp,
      accuracyAvg: myStats.accuracyAvg,
      quizzesCompleted: myStats.quizzesCompleted,
      bestStreak: myStats.bestStreak,
    };
  }

  async byCategory(categorySlug: string, page = 1, pageSize = 20) {
    const entries = await this.prisma.$queryRaw<
      Array<{
        user_id: string;
        username: string;
        display_name: string;
        avatar_url: string | null;
        total_xp: bigint;
        attempts_count: bigint;
      }>
    >`
      SELECT 
        u.id as user_id,
        u.username,
        u."displayName" as display_name,
        u."avatarUrl" as avatar_url,
        COALESCE(SUM(a."xpEarned"), 0)::bigint as total_xp,
        COUNT(a.id)::bigint as attempts_count
      FROM "User" u
      INNER JOIN "Attempt" a ON a."userId" = u.id
      INNER JOIN "Quiz" q ON q.id = a."quizId"
      INNER JOIN "Category" c ON c.id = q."categoryId"
      WHERE c.slug = ${categorySlug}
        AND a.status = 'COMPLETED'
      GROUP BY u.id, u.username, u."displayName", u."avatarUrl"
      ORDER BY total_xp DESC
      LIMIT ${pageSize}
      OFFSET ${(page - 1) * pageSize}
    `;

    return {
      data: entries.map((e, idx) => ({
        position: (page - 1) * pageSize + idx + 1,
        user: {
          id: e.user_id,
          username: e.username,
          displayName: e.display_name,
          avatarUrl: e.avatar_url,
        },
        totalXp: Number(e.total_xp),
        attemptsCount: Number(e.attempts_count),
      })),
      category: categorySlug,
      meta: { page, pageSize },
    };
  }
}
