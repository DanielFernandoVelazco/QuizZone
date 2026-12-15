import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AttemptStatus,
  Difficulty,
  Prisma,
  QuestionType,
} from '@prisma/client';
import { AchievementsService } from '../achievements/achievements.service';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitAnswerDto } from './dto';
import {
  applyXp,
  computeRank,
  computeXpEarned,
  processAnswer,
} from './gameplay.calculator';

type PlayableQuestion = {
  id: string;
  code: string;
  type: QuestionType;
  prompt: string;
  codeBlockLanguage: string | null;
  codeBlockContent: string | null;
  difficulty: Difficulty;
  options: { id: string; label: string; text: string }[];
};

type AttemptForResult = {
  id: string;
  status: AttemptStatus;
  totalScore: number | null;
  accuracy: number | null;
  correctCount: number | null;
  wrongCount: number | null;
  timeSpentMs: number | null;
  rank: string | null;
  xpEarned: number | null;
  coinsEarned: number | null;
  levelBefore: number | null;
  levelAfter: number | null;
  isVictory: boolean | null;
  liveScore: number;
  bestStreak: number;
  quiz: {
    slug: string;
    title: string;
    xpReward: number;
    coinReward: number;
    requiredAccuracy: number;
  };
  answers: {
    id: string;
    isCorrect: boolean;
    selectedOptionId: string | null;
    timeExpired: boolean;
  }[];
};

const MAX_REACTION_GRACE_MS = 5000;

const ATTEMPT_WITH_RELATIONS = {
  quiz: {
    select: {
      slug: true,
      title: true,
      secondsPerQuestion: true,
      xpReward: true,
      coinReward: true,
      requiredAccuracy: true,
    },
  },
  answers: { orderBy: { order: 'asc' } },
  user: { include: { userStats: true } },
} satisfies Prisma.AttemptInclude;

@Injectable()
export class AttemptsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly achievementsService: AchievementsService,
  ) { }

  async start(userId: string, quizSlug: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { slug: quizSlug },
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        lives: true,
        secondsPerQuestion: true,
        xpReward: true,
        coinReward: true,
        requiredAccuracy: true,
        questions: {
          orderBy: { order: 'asc' },
          select: { questionId: true, order: true, points: true },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz "${quizSlug}" no encontrado`);
    }
    if (quiz.status !== 'PUBLISHED') {
      throw new BadRequestException('El quiz no está publicado');
    }
    if (quiz.questions.length === 0) {
      throw new BadRequestException('El quiz no tiene preguntas');
    }

    await this.prisma.attempt.updateMany({
      where: {
        userId,
        quizId: quiz.id,
        status: { in: ['IN_PROGRESS', 'PAUSED'] },
      },
      data: { status: 'ABANDONED', finishedAt: new Date() },
    });

    await this.prisma.userStats.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });

    const attempt = await this.prisma.attempt.create({
      data: {
        userId,
        quizId: quiz.id,
        lives: quiz.lives,
        status: 'IN_PROGRESS',
        answers: {
          create: quiz.questions.map((q) => ({
            questionId: q.questionId,
            order: q.order,
          })),
        },
      },
    });

    await this.prisma.userStats.update({
      where: { userId },
      data: { quizzesStarted: { increment: 1 } },
    });

    const firstQuestion = await this.getQuestionForPlay(
      quiz.questions[0].questionId,
    );

    return {
      attemptId: attempt.id,
      quiz: {
        slug: quiz.slug,
        title: quiz.title,
        totalQuestions: quiz.questions.length,
        lives: quiz.lives,
        secondsPerQuestion: quiz.secondsPerQuestion,
      },
      state: {
        currentIndex: 0,
        lives: attempt.lives,
        streak: 0,
        multiplier: 1.0,
        score: 0,
      },
      currentQuestion: firstQuestion,
    };
  }

  async getState(userId: string, attemptId: string) {
    const attempt = await this.loadAttempt(userId, attemptId);

    const currentAnswer = attempt.answers.find(
      (a) => a.order === attempt.currentQuestionIndex,
    );

    let currentQuestion: PlayableQuestion | null = null;
    if (
      attempt.status === 'IN_PROGRESS' &&
      currentAnswer?.selectedOptionId === null
    ) {
      currentQuestion = await this.getQuestionForPlay(currentAnswer.questionId);
    }

    return {
      attemptId: attempt.id,
      status: attempt.status,
      quizSlug: attempt.quiz.slug,
      quizTitle: attempt.quiz.title,
      secondsPerQuestion: attempt.quiz.secondsPerQuestion,
      totalQuestions: attempt.answers.length,
      state: {
        currentIndex: attempt.currentQuestionIndex,
        lives: attempt.lives,
        streak: attempt.streak,
        bestStreak: attempt.bestStreak,
        multiplier: attempt.multiplier,
        score: attempt.liveScore,
      },
      currentQuestion,
    };
  }

  async submitAnswer(userId: string, attemptId: string, dto: SubmitAnswerDto) {
    const attempt = await this.loadAttempt(userId, attemptId);

    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException(
        `El intento no está en progreso (estado: ${attempt.status})`,
      );
    }

    const currentAnswer = attempt.answers.find(
      (a) => a.order === attempt.currentQuestionIndex,
    );

    if (!currentAnswer) {
      throw new BadRequestException('No hay pregunta actual');
    }
    if (currentAnswer.questionId !== dto.questionId) {
      throw new BadRequestException(
        'La pregunta enviada no corresponde a la pregunta actual',
      );
    }
    if (currentAnswer.selectedOptionId !== null) {
      throw new ConflictException('Esta pregunta ya fue respondida');
    }

    const maxReaction =
      attempt.quiz.secondsPerQuestion * 1000 + MAX_REACTION_GRACE_MS;
    const reactionTimeMs = Math.min(dto.reactionTimeMs, maxReaction);
    const timeExpired = dto.reactionTimeMs > maxReaction;

    let isCorrect = false;

    if (dto.optionId && !timeExpired) {
      const option = await this.prisma.questionOption.findUnique({
        where: { id: dto.optionId },
        select: { id: true, isCorrect: true, questionId: true },
      });

      if (!option || option.questionId !== dto.questionId) {
        throw new BadRequestException('Opción inválida');
      }

      isCorrect = option.isCorrect;
    }

    const correctOpt = await this.prisma.questionOption.findFirst({
      where: { questionId: dto.questionId, isCorrect: true },
      select: { id: true },
    });
    const correctOptionId = correctOpt?.id ?? null;

    const outcome = processAnswer({
      isCorrect,
      reactionTimeMs,
      currentStreak: attempt.streak,
      currentBestStreak: attempt.bestStreak,
      currentLives: attempt.lives,
    });

    await this.prisma.attemptAnswer.update({
      where: { id: currentAnswer.id },
      data: {
        selectedOptionId: dto.optionId ?? null,
        isCorrect,
        reactionTimeMs,
        timeExpired,
        answeredAt: new Date(),
      },
    });

    const isLast = attempt.currentQuestionIndex >= attempt.answers.length - 1;
    const noLives = outcome.livesLeft <= 0;
    const shouldFinish = isLast || noLives;

    const nextIndex = isLast
      ? attempt.currentQuestionIndex
      : attempt.currentQuestionIndex + 1;

    const newStatus: AttemptStatus = shouldFinish
      ? noLives
        ? 'TIMEOUT'
        : 'COMPLETED'
      : 'IN_PROGRESS';

    const newScore = attempt.liveScore + outcome.scoreDelta;

    await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: {
        streak: outcome.streak,
        bestStreak: outcome.bestStreak,
        multiplier: outcome.multiplier,
        lives: outcome.livesLeft,
        liveScore: newScore,
        currentQuestionIndex: nextIndex,
        ...(shouldFinish && {
          status: newStatus,
          finishedAt: new Date(),
        }),
      },
    });

    if (shouldFinish) {
      const result = await this.finalizeAttempt(attempt.id);
      return {
        isCorrect,
        correctOptionId,
        scoreDelta: outcome.scoreDelta,
        newScore,
        newStreak: outcome.streak,
        newMultiplier: outcome.multiplier,
        livesLeft: outcome.livesLeft,
        finished: true,
        result,
      };
    }

    const nextAnswer = attempt.answers.find((a) => a.order === nextIndex);
    const nextQuestion = nextAnswer
      ? await this.getQuestionForPlay(nextAnswer.questionId)
      : null;

    return {
      isCorrect,
      correctOptionId,
      scoreDelta: outcome.scoreDelta,
      newScore,
      newStreak: outcome.streak,
      newMultiplier: outcome.multiplier,
      livesLeft: outcome.livesLeft,
      finished: false,
      nextQuestion,
    };
  }

  async pause(userId: string, attemptId: string) {
    const attempt = await this.loadAttempt(userId, attemptId);
    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Solo se puede pausar un intento en progreso');
    }
    await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: { status: 'PAUSED' },
    });
    return { success: true, status: 'PAUSED' };
  }

  async resume(userId: string, attemptId: string) {
    const attempt = await this.loadAttempt(userId, attemptId);
    if (attempt.status !== 'PAUSED') {
      throw new BadRequestException('Solo se puede resumir un intento pausado');
    }
    await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: { status: 'IN_PROGRESS' },
    });
    return { success: true, status: 'IN_PROGRESS' };
  }

  async finish(userId: string, attemptId: string) {
    const attempt = await this.loadAttempt(userId, attemptId);
    if (attempt.status !== 'IN_PROGRESS' && attempt.status !== 'PAUSED') {
      throw new BadRequestException(
        `No se puede finalizar un intento en estado ${attempt.status}`,
      );
    }
    await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: { status: 'COMPLETED', finishedAt: new Date() },
    });
    return this.finalizeAttempt(attempt.id);
  }

  async abandon(userId: string, attemptId: string) {
    const attempt = await this.loadAttempt(userId, attemptId);
    if (attempt.status !== 'IN_PROGRESS' && attempt.status !== 'PAUSED') {
      throw new BadRequestException(
        `No se puede abandonar un intento en estado ${attempt.status}`,
      );
    }
    await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: { status: 'ABANDONED', finishedAt: new Date() },
    });
    return { success: true, status: 'ABANDONED' };
  }

  async getResult(userId: string, attemptId: string) {
    const attempt = await this.loadAttempt(userId, attemptId);
    if (attempt.status === 'IN_PROGRESS' || attempt.status === 'PAUSED') {
      throw new BadRequestException('El intento aún no ha finalizado');
    }
    return this.buildResult(attempt as unknown as AttemptForResult, []);
  }

  async getReview(userId: string, attemptId: string) {
    const attempt = await this.loadAttempt(userId, attemptId);
    if (attempt.status === 'IN_PROGRESS' || attempt.status === 'PAUSED') {
      throw new BadRequestException('El intento aún no ha finalizado');
    }

    const questionIds = attempt.answers.map((a) => a.questionId);
    const questions = await this.prisma.question.findMany({
      where: { id: { in: questionIds } },
      include: { options: { orderBy: { order: 'asc' } } },
    });

    const questionMap = new Map(questions.map((q) => [q.id, q]));

    const items = attempt.answers
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((a) => {
        const q = questionMap.get(a.questionId);
        if (!q) return null;
        const selectedOption = q.options.find((o) => o.id === a.selectedOptionId);
        const correctOption = q.options.find((o) => o.isCorrect);
        return {
          order: a.order,
          questionId: a.questionId,
          prompt: q.prompt,
          codeBlockLanguage: q.codeBlockLanguage,
          codeBlockContent: q.codeBlockContent,
          explanation: q.explanation,
          difficulty: q.difficulty,
          isCorrect: a.isCorrect,
          reactionTimeMs: a.reactionTimeMs,
          timeExpired: a.timeExpired,
          selectedOption: selectedOption
            ? {
              id: selectedOption.id,
              label: selectedOption.label,
              text: selectedOption.text,
            }
            : null,
          correctOption: correctOption
            ? {
              id: correctOption.id,
              label: correctOption.label,
              text: correctOption.text,
              explanation: correctOption.explanation,
            }
            : null,
          options: q.options.map((o) => ({
            id: o.id,
            label: o.label,
            text: o.text,
            isCorrect: o.isCorrect,
            explanation: o.explanation,
          })),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      attemptId: attempt.id,
      quizSlug: attempt.quiz.slug,
      quizTitle: attempt.quiz.title,
      status: attempt.status,
      summary: this.buildResult(attempt as unknown as AttemptForResult, []),
      questions: items,
    };
  }

  async history(userId: string, limit = 20) {
    const attempts = await this.prisma.attempt.findMany({
      where: {
        userId,
        status: { in: ['COMPLETED', 'TIMEOUT', 'ABANDONED'] },
      },
      orderBy: { finishedAt: 'desc' },
      take: limit,
      include: {
        quiz: {
          select: {
            slug: true,
            title: true,
            category: { select: { slug: true, name: true } },
          },
        },
      },
    });

    return {
      data: attempts.map((a) => ({
        attemptId: a.id,
        quiz: a.quiz,
        status: a.status,
        accuracy: a.accuracy,
        rank: a.rank,
        totalScore: a.totalScore,
        xpEarned: a.xpEarned,
        isVictory: a.isVictory,
        finishedAt: a.finishedAt,
      })),
    };
  }

  private async loadAttempt(userId: string, attemptId: string) {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
      include: ATTEMPT_WITH_RELATIONS,
    });

    if (!attempt) {
      throw new NotFoundException('Intento no encontrado');
    }
    if (attempt.userId !== userId) {
      throw new ForbiddenException('No tienes acceso a este intento');
    }

    return attempt;
  }

  private async getQuestionForPlay(questionId: string): Promise<PlayableQuestion> {
    const q = await this.prisma.question.findUnique({
      where: { id: questionId },
      select: {
        id: true,
        code: true,
        type: true,
        prompt: true,
        codeBlockLanguage: true,
        codeBlockContent: true,
        difficulty: true,
        options: {
          orderBy: { order: 'asc' },
          select: { id: true, label: true, text: true },
        },
      },
    });

    if (!q) {
      throw new NotFoundException('Pregunta no encontrada');
    }
    return q;
  }

  private async finalizeAttempt(attemptId: string) {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
      include: ATTEMPT_WITH_RELATIONS,
    });

    if (!attempt) {
      throw new NotFoundException('Intento no encontrado');
    }

    if (attempt.totalScore !== null) {
      return this.buildResult(attempt as unknown as AttemptForResult, []);
    }

    const totalAnswered = attempt.answers.filter(
      (a) => a.selectedOptionId !== null || a.timeExpired,
    ).length;
    const correctCount = attempt.answers.filter((a) => a.isCorrect).length;
    const wrongCount = totalAnswered - correctCount;
    const totalQuestions = attempt.answers.length;

    const accuracy =
      totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
    const roundedAccuracy = Math.round(accuracy * 10) / 10;

    const timeSpentMs = attempt.finishedAt
      ? attempt.finishedAt.getTime() - attempt.startedAt.getTime()
      : 0;

    const isVictory = roundedAccuracy >= attempt.quiz.requiredAccuracy;
    const rank = computeRank(roundedAccuracy);

    let userStats = attempt.user.userStats;
    if (!userStats) {
      userStats = await this.prisma.userStats.create({
        data: { userId: attempt.user.id },
      });
    }

    const levelBefore = userStats.level;

    const finishedProperly =
      attempt.status === 'COMPLETED' ||
      (attempt.status === 'TIMEOUT' && correctCount > 0);

    const xpEarned = finishedProperly
      ? computeXpEarned({
        quizXpReward: attempt.quiz.xpReward,
        accuracy: roundedAccuracy,
        isVictory,
      })
      : 0;

    const coinsEarned = isVictory ? attempt.quiz.coinReward : 0;

    const newLevelState = applyXp({
      currentLevel: userStats.level,
      currentLevelXp: userStats.currentLevelXp,
      xpToNextLevel: userStats.xpToNextLevel,
      xpEarned,
    });

    const levelAfter = newLevelState.level;

    const completedBefore = userStats.quizzesCompleted;
    const newAccuracyAvg =
      completedBefore === 0
        ? roundedAccuracy
        : (userStats.accuracyAvg * completedBefore + roundedAccuracy) /
        (completedBefore + 1);

    const newAvgTime =
      totalAnswered === 0
        ? userStats.avgTimePerQuestion
        : (userStats.avgTimePerQuestion * completedBefore +
          timeSpentMs / Math.max(totalAnswered, 1) / 1000) /
        (completedBefore + 1);

    // ← FIX: actualizar bestStreak en UserStats
    const newBestStreak = Math.max(userStats.bestStreak, attempt.bestStreak);

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.userStats.update({
        where: { userId: attempt.user.id },
        data: {
          level: newLevelState.level,
          totalXp: { increment: xpEarned },
          currentLevelXp: newLevelState.currentLevelXp,
          xpToNextLevel: newLevelState.xpToNextLevel,
          pulseCoins: { increment: coinsEarned },
          accuracyAvg: newAccuracyAvg,
          avgTimePerQuestion: newAvgTime,
          quizzesCompleted: { increment: finishedProperly ? 1 : 0 },
          bestStreak: newBestStreak,
        },
      });

      return tx.attempt.update({
        where: { id: attemptId },
        data: {
          totalScore: attempt.liveScore,
          accuracy: roundedAccuracy,
          correctCount,
          wrongCount,
          timeSpentMs,
          rank,
          xpEarned,
          coinsEarned,
          levelBefore,
          levelAfter,
          isVictory,
        },
        include: ATTEMPT_WITH_RELATIONS,
      });
    });

    // Evaluar y desbloquear achievements (suma rewards a UserStats)
    const categoriesPlayedResult = await this.prisma.$queryRaw<
      Array<{ count: bigint }>
    >`
      SELECT COUNT(DISTINCT q."categoryId")::bigint as count
      FROM "Attempt" a
      INNER JOIN "Quiz" q ON q.id = a."quizId"
      WHERE a."userId" = ${attempt.user.id} AND a.status = 'COMPLETED'
    `;

    const unlockedAchievements =
      await this.achievementsService.checkAndUnlockAchievements(
        attempt.user.id,
        {
          accuracy: roundedAccuracy,
          correctCount,
          bestStreak: attempt.bestStreak,
          categoriesPlayed: Number(categoriesPlayedResult[0]?.count ?? 0),
          playedAt: attempt.finishedAt ?? new Date(),
          isVictory,
        },
      );

    return this.buildResult(
      updated as unknown as AttemptForResult,
      unlockedAchievements,
    );
  }

  private buildResult(
    attempt: AttemptForResult,
    unlockedAchievements: Array<{
      code: string;
      name: string;
      description: string;
      rarity: string;
      ap: number;
      rewards: { xp: number; coins: number; title?: string; frame?: string };
    }>,
  ) {
    return {
      attemptId: attempt.id,
      quiz: {
        slug: attempt.quiz.slug,
        title: attempt.quiz.title,
        requiredAccuracy: attempt.quiz.requiredAccuracy,
      },
      status: attempt.status,
      totalQuestions: attempt.answers.length,
      totalScore: attempt.totalScore ?? attempt.liveScore,
      accuracy: attempt.accuracy ?? 0,
      correctCount: attempt.correctCount ?? 0,
      wrongCount: attempt.wrongCount ?? 0,
      bestStreak: attempt.bestStreak,
      timeSpentMs: attempt.timeSpentMs ?? 0,
      rank: attempt.rank ?? 'C',
      xpEarned: attempt.xpEarned ?? 0,
      coinsEarned: attempt.coinsEarned ?? 0,
      isVictory: attempt.isVictory ?? false,
      levelBefore: attempt.levelBefore ?? 1,
      levelAfter: attempt.levelAfter ?? 1,
      leveledUp: (attempt.levelAfter ?? 1) > (attempt.levelBefore ?? 1),
      unlockedAchievements,
    };
  }
}