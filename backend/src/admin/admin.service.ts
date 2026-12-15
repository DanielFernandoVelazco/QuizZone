import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [
      usersTotal,
      usersByRole,
      quizzesTotal,
      quizzesByStatus,
      questionsTotal,
      categoriesTotal,
      attemptsTotal,
      attemptsCompleted,
      achievementsTotal,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.groupBy({
        by: ['role'],
        _count: true,
      }),
      this.prisma.quiz.count(),
      this.prisma.quiz.groupBy({
        by: ['status'],
        _count: true,
      }),
      this.prisma.question.count(),
      this.prisma.category.count(),
      this.prisma.attempt.count(),
      this.prisma.attempt.count({ where: { status: 'COMPLETED' } }),
      this.prisma.achievement.count(),
    ]);

    const roleMap: Record<string, number> = {};
    for (const r of usersByRole) {
      roleMap[r.role] = r._count;
    }

    const statusMap: Record<string, number> = {};
    for (const s of quizzesByStatus) {
      statusMap[s.status] = s._count;
    }

    return {
      users: {
        total: usersTotal,
        byRole: roleMap,
      },
      quizzes: {
        total: quizzesTotal,
        byStatus: statusMap,
      },
      questions: { total: questionsTotal },
      categories: { total: categoriesTotal },
      attempts: {
        total: attemptsTotal,
        completed: attemptsCompleted,
      },
      achievements: { total: achievementsTotal },
    };
  }

  async listUsers(limit = 100) {
    const users = await this.prisma.user.findMany({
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
        userStats: {
          select: {
            level: true,
            totalXp: true,
            quizzesCompleted: true,
            accuracyAvg: true,
          },
        },
      },
    });

    return { data: users };
  }

  async changeUserRole(userId: string, role: Role, actorId: string) {
    if (userId === actorId) {
      throw new BadRequestException(
        'No puedes cambiar tu propio rol. Pide a otro admin que lo haga.',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, username: true },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (user.role === 'SUPERUSER' && role !== 'SUPERUSER') {
      const superCount = await this.prisma.user.count({
        where: { role: 'SUPERUSER' },
      });
      if (superCount <= 1) {
        throw new BadRequestException(
          'No se puede demote el último SUPERUSER del sistema',
        );
      }
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
      },
    });
  }
}
