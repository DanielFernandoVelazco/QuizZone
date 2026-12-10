import { Injectable, NotFoundException } from '@nestjs/common';
import { AchievementState } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { applyXp } from '../attempts/gameplay.calculator';

export interface UnlockedAchievement {
  code: string;
  name: string;
  description: string;
  rarity: string;
  ap: number;
  rewards: { xp: number; coins: number; title?: string; frame?: string };
}

export interface AchievementContext {
  accuracy: number;
  correctCount: number;
  bestStreak: number;
  categoriesPlayed: number;
  playedAt: Date;
  isVictory: boolean;
}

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

  /**
   * Evalúa, persiste desbloqueos y suma rewards (XP, coins, AP).
   * Llamado desde AttemptsService al finalizar un intento.
   * Devuelve la lista de achievements NUEVAMENTE desbloqueados en esta llamada.
   */
  async checkAndUnlockAchievements(
    userId: string,
    context: AchievementContext,
  ): Promise<UnlockedAchievement[]> {
    const achievements = await this.prisma.achievement.findMany();
    const existing = await this.prisma.userAchievement.findMany({
      where: { userId },
    });
    const existingMap = new Map(existing.map((ua) => [ua.achievementId, ua]));

    const stats = await this.prisma.userStats.findUnique({
      where: { userId },
    });
    if (!stats) return [];

    const newlyUnlocked: UnlockedAchievement[] = [];
    let totalAp = 0;
    let totalXp = 0;
    let totalCoins = 0;

    for (const ach of achievements) {
      const ua = existingMap.get(ach.id);
      if (ua?.state === 'UNLOCKED') continue;

      const evaluation = this.evaluateForUnlock(
        ach.criteria as Record<string, unknown>,
        stats,
        context,
      );

      if (evaluation.shouldUnlock) {
        const rewards = (ach.rewards ?? {}) as {
          xp?: number;
          coins?: number;
          title?: string;
          frame?: string;
        };

        if (ua) {
          await this.prisma.userAchievement.update({
            where: { id: ua.id },
            data: {
              state: 'UNLOCKED',
              progress: evaluation.progress,
              target: evaluation.target,
              unlockedAt: new Date(),
            },
          });
        } else {
          await this.prisma.userAchievement.create({
            data: {
              userId,
              achievementId: ach.id,
              state: 'UNLOCKED',
              progress: evaluation.progress,
              target: evaluation.target,
              unlockedAt: new Date(),
            },
          });
        }

        totalAp += ach.ap;
        totalXp += rewards.xp ?? 0;
        totalCoins += rewards.coins ?? 0;

        newlyUnlocked.push({
          code: ach.code,
          name: ach.name,
          description: ach.description,
          rarity: ach.rarity,
          ap: ach.ap,
          rewards: {
            xp: rewards.xp ?? 0,
            coins: rewards.coins ?? 0,
            title: rewards.title,
            frame: rewards.frame,
          },
        });
      } else if (evaluation.progress > 0) {
        // Actualizar progreso IN_PROGRESS
        if (ua) {
          await this.prisma.userAchievement.update({
            where: { id: ua.id },
            data: {
              state: 'IN_PROGRESS',
              progress: evaluation.progress,
              target: evaluation.target,
            },
          });
        } else {
          await this.prisma.userAchievement.create({
            data: {
              userId,
              achievementId: ach.id,
              state: 'IN_PROGRESS',
              progress: evaluation.progress,
              target: evaluation.target,
            },
          });
        }
      }
    }

    // Aplicar rewards a UserStats (incluye level up si aplica)
    if (newlyUnlocked.length > 0) {
      const newLevelState = applyXp({
        currentLevel: stats.level,
        currentLevelXp: stats.currentLevelXp,
        xpToNextLevel: stats.xpToNextLevel,
        xpEarned: totalXp,
      });

      await this.prisma.userStats.update({
        where: { userId },
        data: {
          level: newLevelState.level,
          totalXp: { increment: totalXp },
          currentLevelXp: newLevelState.currentLevelXp,
          xpToNextLevel: newLevelState.xpToNextLevel,
          pulseCoins: { increment: totalCoins },
          achievementPoints: { increment: totalAp },
        },
      });
    }

    return newlyUnlocked;
  }

  // ============================================================
  // EVALUACIÓN
  // ============================================================

  /**
   * Evaluación pasiva (solo lectura) para listAll / getOne.
   * No considera el contexto del attempt actual, solo stats persistidos.
   */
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
        target = 1;
        progress = 0; // Solo se puede saber al terminar un attempt
        break;
      case 'CATEGORIES_PLAYED':
        target = (criteria.target as number) ?? 1;
        progress = Math.min((stats as { categoriesPlayed?: number }).categoriesPlayed ?? 0, target);
        break;
      case 'TIME_WINDOW':
        target = 1;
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

  /**
   * Evaluación activa (con contexto del attempt actual).
   * Decide si se desbloquea AHORA con el intento recién terminado.
   */
  private evaluateForUnlock(
    criteria: Record<string, unknown>,
    stats: {
      level: number;
      quizzesCompleted: number;
      bestStreak: number;
      avgTimePerQuestion: number;
    },
    context: AchievementContext,
  ): { shouldUnlock: boolean; progress: number; target: number } {
    const type = criteria.type as string;
    const target = (criteria.target as number) ?? 1;

    switch (type) {
      case 'QUIZZES_COMPLETED': {
        const value = stats.quizzesCompleted; // Ya incluye el intento actual
        return {
          shouldUnlock: value >= target,
          progress: Math.min(value, target),
          target,
        };
      }

      case 'BEST_STREAK': {
        const value = Math.max(stats.bestStreak, context.bestStreak);
        return {
          shouldUnlock: value >= target,
          progress: Math.min(value, target),
          target,
        };
      }

      case 'LEVEL': {
        const value = stats.level;
        return {
          shouldUnlock: value >= target,
          progress: Math.min(value, target),
          target,
        };
      }

      case 'AVG_TIME': {
        const passed =
          stats.avgTimePerQuestion > 0 &&
          stats.avgTimePerQuestion <= target;
        return {
          shouldUnlock: passed,
          progress: passed ? target : 0,
          target,
        };
      }

      case 'PERFECT_ATTEMPT': {
        const passed = context.accuracy >= 100;
        return {
          shouldUnlock: passed,
          progress: passed ? 1 : 0,
          target: 1,
        };
      }

      case 'CATEGORIES_PLAYED': {
        const value = context.categoriesPlayed;
        return {
          shouldUnlock: value >= target,
          progress: Math.min(value, target),
          target,
        };
      }

      case 'TIME_WINDOW': {
        const hour = context.playedAt.getHours();
        const from = (criteria.from as number) ?? 0;
        const to = (criteria.to as number) ?? 24;
        const inWindow = hour >= from && hour < to;
        return {
          shouldUnlock: inWindow,
          progress: inWindow ? 1 : 0,
          target: 1,
        };
      }

      default:
        return { shouldUnlock: false, progress: 0, target: 1 };
    }
  }
}