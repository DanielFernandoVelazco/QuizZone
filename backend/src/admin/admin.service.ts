import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) { }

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


  // ============================================================
  // ANALYTICS
  // ============================================================

  async getAnalyticsOverview() {
    const [totalAttempts, completed, abandoned] = await Promise.all([
      this.prisma.attempt.count(),
      this.prisma.attempt.findMany({
        where: { status: 'COMPLETED' },
        select: { timeSpentMs: true, accuracy: true, totalScore: true },
      }),
      this.prisma.attempt.count({ where: { status: 'ABANDONED' } }),
    ]);

    const completedCount = completed.length;

    const avgTimeMs =
      completedCount > 0
        ? completed.reduce((s, a) => s + (a.timeSpentMs ?? 0), 0) /
        completedCount
        : 0;

    const avgAccuracy =
      completedCount > 0
        ? completed.reduce((s, a) => s + (a.accuracy ?? 0), 0) /
        completedCount
        : 0;

    const abandonRate =
      totalAttempts > 0 ? (abandoned / totalAttempts) * 100 : 0;

    return {
      totalAttempts,
      completedAttempts: completedCount,
      abandonedAttempts: abandoned,
      avgTimeMs: Math.round(avgTimeMs),
      avgAccuracy: Math.round(avgAccuracy * 10) / 10,
      abandonRate: Math.round(abandonRate * 10) / 10,
    };
  }

  async getCategoryAccuracy() {
    const rows = await this.prisma.$queryRaw<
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
      WHERE a.status = 'COMPLETED' AND a.accuracy IS NOT NULL
      GROUP BY c.id, c.slug, c.name, c.icon
      ORDER BY accuracy DESC
    `;

    return rows.map((r) => ({
      categorySlug: r.category_slug,
      categoryName: r.category_name,
      categoryIcon: r.category_icon,
      accuracy: Math.round(r.accuracy * 10) / 10,
      attempts: Number(r.attempts),
    }));
  }

  async getRetentionCurve() {
    // Traer intentos finalizados CON sus respuestas en una sola query
    const finishedAttempts = await this.prisma.attempt.findMany({
      where: {
        status: { in: ['COMPLETED', 'TIMEOUT', 'ABANDONED'] },
      },
      select: {
        id: true,
        answers: {
          where: { answeredAt: { not: null } },
          select: { order: true },
        },
      },
    });

    if (finishedAttempts.length === 0) {
      return [];
    }

    const totalAttempts = finishedAttempts.length;
    const counts = new Map<number, number>();

    for (const attempt of finishedAttempts) {
      for (const answer of attempt.answers) {
        counts.set(answer.order, (counts.get(answer.order) ?? 0) + 1);
      }
    }

    if (counts.size === 0) {
      return [];
    }

    const maxOrder = Math.max(...Array.from(counts.keys()));

    const curve: Array<{
      order: number;
      questionNumber: number;
      answeredCount: number;
      retentionPercent: number;
    }> = [];

    for (let i = 0; i <= maxOrder; i++) {
      const count = counts.get(i) ?? 0;
      const pct = (count / totalAttempts) * 100;
      curve.push({
        order: i,
        questionNumber: i + 1,
        answeredCount: count,
        retentionPercent: Math.round(pct * 10) / 10,
      });
    }

    return curve;
  }

  async getCriticalQuestions(limit = 5) {
    const rows = await this.prisma.$queryRaw<
      Array<{
        question_id: string;
        question_code: string;
        question_prompt: string;
        difficulty: string;
        category_name: string;
        total_answers: bigint;
        correct_answers: bigint;
        accuracy: number;
      }>
    >`
      SELECT 
        q.id as question_id,
        q.code as question_code,
        q.prompt as question_prompt,
        q.difficulty,
        c.name as category_name,
        COUNT(aa.id)::bigint as total_answers,
        SUM(CASE WHEN aa."isCorrect" THEN 1 ELSE 0 END)::bigint as correct_answers,
        (SUM(CASE WHEN aa."isCorrect" THEN 1 ELSE 0 END)::float / NULLIF(COUNT(aa.id), 0)) * 100 as accuracy
      FROM "Question" q
      INNER JOIN "QuizQuestion" qq ON qq."questionId" = q.id
      INNER JOIN "Quiz" quiz ON quiz.id = qq."quizId"
      INNER JOIN "Category" c ON c.id = quiz."categoryId"
      INNER JOIN "AttemptAnswer" aa ON aa."questionId" = q.id
      INNER JOIN "Attempt" at ON at.id = aa."attemptId"
      WHERE aa."answeredAt" IS NOT NULL
        AND at.status IN ('COMPLETED', 'TIMEOUT')
      GROUP BY q.id, q.code, q.prompt, q.difficulty, c.name
      HAVING COUNT(aa.id) >= 3
      ORDER BY accuracy ASC
      LIMIT ${limit}
    `;

    return rows.map((r) => ({
      id: r.question_id,
      code: r.question_code,
      prompt: r.question_prompt,
      difficulty: r.difficulty,
      category: r.category_name,
      totalAnswers: Number(r.total_answers),
      correctAnswers: Number(r.correct_answers),
      accuracy: Math.round(r.accuracy * 10) / 10,
    }));
  }
}
