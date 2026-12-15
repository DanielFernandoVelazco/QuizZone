import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto';

// Vista completa del usuario (para /me) — incluye todo menos datos sensibles
const PRIVATE_USER_SELECT = {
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
  updatedAt: true,
} as const;

// Vista pública (para /users/:username) — sin email ni datos de sesión
const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  displayName: true,
  bio: true,
  avatarUrl: true,
  role: true,
  isVerified: true,
  isOnline: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: PRIVATE_USER_SELECT,
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async updateMe(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.displayName !== undefined && { displayName: dto.displayName }),
        ...(dto.bio !== undefined && { bio: dto.bio }),
        ...(dto.avatarUrl !== undefined && { avatarUrl: dto.avatarUrl }),
      },
      select: PRIVATE_USER_SELECT,
    });
  }

  async getPublicProfile(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) {
      throw new NotFoundException(`Usuario @${username} no encontrado`);
    }

    return user;
  }

  async getSessions(userId: string) {
    return this.prisma.deviceSession.findMany({
      where: { userId },
      orderBy: { lastActive: 'desc' },
      select: {
        id: true,
        device: true,
        browser: true,
        location: true,
        ip: true,
        isCurrent: true,
        lastActive: true,
        createdAt: true,
      },
    });
  }

  async deleteSession(userId: string, sessionId: string) {
    const session = await this.prisma.deviceSession.findFirst({
      where: { id: sessionId, userId },
    });

    if (!session) {
      throw new NotFoundException('Sesión no encontrada');
    }

    await this.prisma.deviceSession.delete({ where: { id: sessionId } });
    return { success: true };
  }

  async listAllForAdmin(limit = 50) {
    return this.prisma.user.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        role: true,
        isVerified: true,
        isOnline: true,
        createdAt: true,
      },
    });
  }


  async getPublicStats(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        ...PUBLIC_USER_SELECT,
        userStats: {
          select: {
            level: true,
            totalXp: true,
            currentLevelXp: true,
            xpToNextLevel: true,
            quizzesCompleted: true,
            accuracyAvg: true,
            bestStreak: true,
            pulseCoins: true,
            achievementPoints: true,
            streakDays: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`Usuario @${username} no encontrado`);
    }

    const { userStats, ...userData } = user;

    const [matches, achievements, position] = await Promise.all([
      this.prisma.attempt.findMany({
        where: {
          userId: user.id,
          status: { in: ['COMPLETED', 'TIMEOUT'] },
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
      this.prisma.userAchievement.findMany({
        where: { userId: user.id, state: 'UNLOCKED' },
        orderBy: { unlockedAt: 'desc' },
        take: 6,
        include: {
          achievement: {
            select: {
              code: true,
              name: true,
              description: true,
              rarity: true,
              icon: true,
              ap: true,
            },
          },
        },
      }),
      userStats
        ? this.prisma.userStats
            .count({
              where: {
                OR: [
                  { totalXp: { gt: userStats.totalXp } },
                  {
                    totalXp: userStats.totalXp,
                    accuracyAvg: { gt: userStats.accuracyAvg },
                  },
                ],
              },
            })
            .then((c) => c + 1)
        : Promise.resolve(null as number | null),
    ]);

    return {
      user: userData,
      stats: userStats
        ? {
            ...userStats,
            rankTitle: this.computeRankTitle(userStats.level),
          }
        : null,
      position,
      recentMatches: matches.map((m) => ({
        attemptId: m.id,
        quiz: m.quiz,
        status: m.status,
        accuracy: m.accuracy,
        rank: m.rank,
        xpEarned: m.xpEarned,
        isVictory: m.isVictory,
        finishedAt: m.finishedAt,
      })),
      topAchievements: achievements.map((ua) => ({
        code: ua.achievement.code,
        name: ua.achievement.name,
        description: ua.achievement.description,
        rarity: ua.achievement.rarity,
        icon: ua.achievement.icon,
        ap: ua.achievement.ap,
        unlockedAt: ua.unlockedAt,
      })),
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
}
