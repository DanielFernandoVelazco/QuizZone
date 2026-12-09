import { Injectable, NotFoundException } from '@nestjs/common';
import { AchievementState } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AchievementsService {
  constructor(private readonly prisma: PrismaService) { }

  async listAll(userId: string) {
    const achievements = await this.prisma.achievement.findMany({
      orderBy: [{ rarity: 'asc' }, { ap: 'desc' }],
    });

    const userAchievements = await this.prisma.userAchievement.findMany({
      where: { userId },
    });

    const userAchMap = new Map(
      userAchievements.map((ua) => [ua.achievementId, ua]),
    );

    const stats = await this.prisma.userStats.findUnique({
      where: { userId },
    });

    return achievements.map((a) => {
      const ua = userAchMap.get(a.id);
      const dynamicState = this.evaluateAchievement(
        a.code,
        a.criteria as Record<string, unknown>,
        stats,
        ua,
      );

      return {
        id: a.id,
        code: a.code,
        name: a.name,
        description: a.description,
        rarity: a.rarity,
        level: a.level,
        ap: a.ap,
        category: a.category,
        icon: a.icon,
        rewards: a.rewards,
        isSecret: a.isSecret,
        earnedByPercent: a.earnedByPercent,
        state: dynamicState.state,
        progress: dynamicState.progress,
        target: dynamicState.target,
        isFeatured: ua?.isFeatured ?? false,
        unlockedAt: ua?.unlockedAt ?? null,
      };
    });
  }

  async getOne(userId: string, code: string) {
    const achievement = await this.prisma.achievement.findUnique({
      where: { code },
    });

    if (!achievement) {
      throw new NotFoundException(`Achievement "${code}" no encontrado`);
    }

    const ua = await this.prisma.userAchievement.findUnique({
      where: {
        userId_achievementId: {
          userId,
          achievementId: achievement.id,
        },
      },
    });

    const stats = await this.prisma.userStats.findUnique({
      where: { userId },
    });

    const dynamicState = this.evaluateAchievement(
      achievement.code,
      achievement.criteria as Record<string, unknown>,
      stats,
      ua ?? undefined,
    );

    return {
      ...achievement,
      state: dynamicState.state,
      progress: dynamicState.progress,
      target: dynamicState.target,
      isFeatured: ua?.isFeatured ?? false,
      unlockedAt: ua?.unlockedAt ?? null,
    };
  }

  async getSummary(userId: string) {
    const all = await this.listAll(userId);

    const unlocked = all.filter((a) => a.state === 'UNLOCKED');
    const inProgress = all.filter((a) => a.state === 'IN_PROGRESS');
    const totalAp = unlocked.reduce((sum, a) => sum + a.ap, 0);

    const byRarity = {
      MYTHIC: all.filter((a) => a.rarity === 'MYTHIC').length,
      LEGENDARY: all.filter((a) => a.rarity === 'LEGENDARY').length,
      EPIC: all.filter((a) => a.rarity === 'EPIC').length,
      RARE: all.filter((a) => a.rarity === 'RARE').length,
      COMMON: all.filter((a) => a.rarity === 'COMMON').length,
    };

    return {
      total: all.length,
      unlocked: unlocked.length,
      inProgress: inProgress.length,
      locked: all.length - unlocked.length - inProgress.length,
      totalAp,
      byRarity,
      featured: all.filter((a) => a.isFeatured),
    };
  }

  async toggleFeatured(userId: string, achievementId: string) {
    const ua = await this.prisma.userAchievement.findUnique({
      where: {
        userId_achievementId: { userId, achievementId },
      },
    });

    if (!ua || ua.state !== 'UNLOCKED') {
      throw new NotFoundException(
        'Solo puedes destacar achievements desbloqueados',
      );
    }

    return this.prisma.userAchievement.update({
      where: { id: ua.id },
      data: { isFeatured: !ua.isFeatured },
    });
  }

  private evaluateAchievement(
    code: string,
    criteria: Record<string, unknown>,
    stats: {
      level: number;
      totalXp: number;
      bestStreak: number;
      quizzesCompleted: number;
      avgTimePerQuestion: number;
    } | null,
    userAchievement:
      | {
        state: AchievementState;
        progress: number;
        target: number;
        unlockedAt: Date | null;
      }
      | undefined,
  ): { state: AchievementState; progress: number; target: number } {
    if (userAchievement?.state === 'UNLOCKED') {
      return {
        state: 'UNLOCKED',
        progress: userAchievement.progress,
        target: userAchievement.target,
      };
    }

    if (!stats) {
      return { state: 'LOCKED', progress: 0, target: 1 };
    }

    const type = criteria.type as string;
    let progress = 0;
    let target = 1;

    switch (type) {
      case 'QUIZZES_COMPLETED':
        target = (criteria.target as number) ?? 1;
        progress = Math.min(stats.quizzesCompleted, target);
        break;
      case 'BEST_STREAK':
        target = (criteria.target as number) ?? 1;
        progress = Math.min(stats.bestStreak, target);
        break;
      case 'LEVEL':
        target = (criteria.target as number) ?? 1;
        progress = Math.min(stats.level, target);
        break;
      case 'AVG_TIME':
        target = (criteria.target as number) ?? 5;
        progress =
          stats.avgTimePerQuestion > 0 && stats.avgTimePerQuestion <= target
            ? target
            : 0;
        break;
      case 'PERFECT_ATTEMPT':
      case 'CATEGORIES_PLAYED':
      case 'TIME_WINDOW':
        target = (criteria.target as number) ?? 1;
        progress = 0;
        break;
      default:
        return { state: 'LOCKED', progress: 0, target: 1 };
    }

    if (progress >= target) {
      return { state: 'IN_PROGRESS', progress, target };
    }

    return {
      state: progress > 0 ? 'IN_PROGRESS' : 'LOCKED',
      progress,
      target,
    };
  }
}