jest.mock('@nestjs/config', () => ({
  ConfigService: class MockConfigService {},
}));

import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AttemptsService } from './attempts.service';
import { PrismaService } from '../prisma/prisma.service';
import { AchievementsService } from '../achievements/achievements.service';

describe('AttemptsService', () => {
  let service: AttemptsService;
  let prisma: any;
  let achievements: any;

  const mockUserId = 'user-1';
  const mockQuizId = 'quiz-1';
  const mockAttemptId = 'attempt-1';

  const mockQuiz = {
    id: mockQuizId,
    slug: 'es-modern-js',
    title: 'Test Quiz',
    status: 'PUBLISHED',
    lives: 3,
    secondsPerQuestion: 30,
    xpReward: 300,
    coinReward: 50,
    requiredAccuracy: 80,
    questions: [
      { questionId: 'q1', order: 0, points: 1 },
      { questionId: 'q2', order: 1, points: 1 },
    ],
  };

  const mockQuestion = {
    id: 'q1',
    code: 'JS-Q-001',
    type: 'MCQ_4',
    prompt: 'Test question?',
    codeBlockLanguage: null,
    codeBlockContent: null,
    difficulty: 'INTERMEDIO',
    options: [
      { id: 'opt-a', label: 'A', text: 'Option A' },
      { id: 'opt-b', label: 'B', text: 'Option B' },
      { id: 'opt-c', label: 'C', text: 'Option C' },
      { id: 'opt-d', label: 'D', text: 'Option D' },
    ],
  };

  const mockUserStats = {
    id: 'stats-1',
    userId: mockUserId,
    level: 1,
    currentLevelXp: 0,
    xpToNextLevel: 5000,
    totalXp: 0,
    pulseCoins: 0,
    achievementPoints: 0,
    quizzesCompleted: 0,
    quizzesStarted: 0,
    accuracyAvg: 0,
    avgTimePerQuestion: 0,
    bestStreak: 0,
    streakDays: 0,
  };

  const mockAttempt = {
    id: mockAttemptId,
    userId: mockUserId,
    quizId: mockQuizId,
    status: 'IN_PROGRESS',
    currentQuestionIndex: 0,
    lives: 3,
    streak: 0,
    bestStreak: 0,
    multiplier: 1.0,
    liveScore: 0,
    totalScore: null,
    accuracy: null,
    correctCount: null,
    wrongCount: null,
    timeSpentMs: null,
    rank: null,
    xpEarned: null,
    coinsEarned: null,
    levelBefore: null,
    levelAfter: null,
    isVictory: null,
    startedAt: new Date(),
    finishedAt: null,
    quiz: mockQuiz,
    answers: [
      {
        id: 'aa-1',
        questionId: 'q1',
        order: 0,
        selectedOptionId: null,
        isCorrect: false,
        reactionTimeMs: 0,
        timeExpired: false,
        answeredAt: null,
      },
      {
        id: 'aa-2',
        questionId: 'q2',
        order: 1,
        selectedOptionId: null,
        isCorrect: false,
        reactionTimeMs: 0,
        timeExpired: false,
        answeredAt: null,
      },
    ],
    user: {
      id: mockUserId,
      userStats: mockUserStats,
    },
  };

  beforeEach(async () => {
    prisma = {
      quiz: { findUnique: jest.fn() },
      attempt: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        findMany: jest.fn(),
      },
      attemptAnswer: { update: jest.fn() },
      question: { findUnique: jest.fn() },
      questionOption: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
      },
      userStats: {
        upsert: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        findUnique: jest.fn(),
      },
      $transaction: jest.fn(async (ops) => {
        if (typeof ops === 'function') {
          return ops(prisma);
        }
        return Promise.all(ops);
      }),
      $queryRaw: jest.fn().mockResolvedValue([{ count: BigInt(1) }]),
    };

    achievements = {
      checkAndUnlockAchievements: jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttemptsService,
        { provide: PrismaService, useValue: prisma },
        { provide: AchievementsService, useValue: achievements },
      ],
    }).compile();

    service = module.get<AttemptsService>(AttemptsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // start
  // ==========================================================================
  describe('start', () => {
    it('should create a new attempt and return first question', async () => {
      prisma.quiz.findUnique.mockResolvedValue(mockQuiz);
      prisma.attempt.updateMany.mockResolvedValue({ count: 0 });
      prisma.userStats.upsert.mockResolvedValue(mockUserStats);
      prisma.attempt.create.mockResolvedValue(mockAttempt);
      prisma.userStats.update.mockResolvedValue({});
      prisma.question.findUnique.mockResolvedValue(mockQuestion);

      const result = await service.start(mockUserId, 'es-modern-js');

      expect(prisma.attempt.updateMany).toHaveBeenCalled();
      expect(prisma.userStats.upsert).toHaveBeenCalled();
      expect(prisma.attempt.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: mockUserId,
          quizId: mockQuizId,
          lives: 3,
          status: 'IN_PROGRESS',
        }),
      });
      expect(prisma.userStats.update).toHaveBeenCalledWith({
        where: { userId: mockUserId },
        data: { quizzesStarted: { increment: 1 } },
      });
      expect(result.attemptId).toBe(mockAttemptId);
      expect(result.quiz.slug).toBe('es-modern-js');
      expect(result.currentQuestion.id).toBe('q1');
    });

    it('should use idx for answer order (not q.order)', async () => {
      prisma.quiz.findUnique.mockResolvedValue(mockQuiz);
      prisma.attempt.updateMany.mockResolvedValue({ count: 0 });
      prisma.userStats.upsert.mockResolvedValue(mockUserStats);
      prisma.attempt.create.mockResolvedValue(mockAttempt);
      prisma.userStats.update.mockResolvedValue({});
      prisma.question.findUnique.mockResolvedValue(mockQuestion);

      await service.start(mockUserId, 'es-modern-js');

      const createCall = prisma.attempt.create.mock.calls[0][0];
      const answersData = createCall.data.answers.create;

      expect(answersData[0].order).toBe(0);
      expect(answersData[1].order).toBe(1);
    });

    it('should throw NotFoundException if quiz does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue(null);

      await expect(service.start(mockUserId, 'noexiste')).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.attempt.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if quiz not published', async () => {
      prisma.quiz.findUnique.mockResolvedValue({
        ...mockQuiz,
        status: 'DRAFT',
      });

      await expect(
        service.start(mockUserId, 'es-modern-js'),
      ).rejects.toThrow('El quiz no está publicado');
    });

    it('should throw BadRequestException if quiz has no questions', async () => {
      prisma.quiz.findUnique.mockResolvedValue({
        ...mockQuiz,
        questions: [],
      });

      await expect(
        service.start(mockUserId, 'es-modern-js'),
      ).rejects.toThrow('El quiz no tiene preguntas');
    });
  });

  // ==========================================================================
  // getState
  // ==========================================================================
  describe('getState', () => {
    it('should return current state with question when in progress', async () => {
      prisma.attempt.findUnique.mockResolvedValue(mockAttempt);
      prisma.question.findUnique.mockResolvedValue(mockQuestion);

      const result = await service.getState(mockUserId, mockAttemptId);

      expect(result.attemptId).toBe(mockAttemptId);
      expect(result.status).toBe('IN_PROGRESS');
      expect(result.state.currentIndex).toBe(0);
      expect(result.state.lives).toBe(3);
      expect(result.currentQuestion).not.toBeNull();
    });

    it('should throw NotFoundException if attempt not found', async () => {
      prisma.attempt.findUnique.mockResolvedValue(null);

      await expect(
        service.getState(mockUserId, 'noexiste'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if attempt belongs to another user', async () => {
      prisma.attempt.findUnique.mockResolvedValue({
        ...mockAttempt,
        userId: 'other-user',
      });

      await expect(
        service.getState(mockUserId, mockAttemptId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should NOT load currentQuestion if attempt already completed', async () => {
      prisma.attempt.findUnique.mockResolvedValue({
        ...mockAttempt,
        status: 'COMPLETED',
        currentQuestionIndex: 1, // last
      });

      const result = await service.getState(mockUserId, mockAttemptId);

      expect(prisma.question.findUnique).not.toHaveBeenCalled();
      expect(result.currentQuestion).toBeNull();
    });
  });

  // ==========================================================================
  // submitAnswer — validación y errores
  // ==========================================================================
  describe('submitAnswer — errors', () => {
    const baseDto = {
      questionId: 'q1',
      optionId: 'opt-a',
      reactionTimeMs: 3000,
    };

    it('should throw if attempt is not in progress', async () => {
      prisma.attempt.findUnique.mockResolvedValue({
        ...mockAttempt,
        status: 'COMPLETED',
      });

      await expect(
        service.submitAnswer(mockUserId, mockAttemptId, baseDto),
      ).rejects.toThrow('no está en progreso');
    });

    it('should throw ConflictException if question already answered', async () => {
      const attemptWithAnswered = {
        ...mockAttempt,
        answers: [
          { ...mockAttempt.answers[0], selectedOptionId: 'opt-a' },
          mockAttempt.answers[1],
        ],
      };
      prisma.attempt.findUnique.mockResolvedValue(attemptWithAnswered);

      await expect(
        service.submitAnswer(mockUserId, mockAttemptId, baseDto),
      ).rejects.toThrow('Esta pregunta ya fue respondida');
    });

    it('should throw if wrong questionId is sent', async () => {
      prisma.attempt.findUnique.mockResolvedValue(mockAttempt);

      await expect(
        service.submitAnswer(mockUserId, mockAttemptId, {
          ...baseDto,
          questionId: 'wrong-q',
        }),
      ).rejects.toThrow('La pregunta enviada no corresponde');
    });

    it('should throw if option does not belong to question', async () => {
      prisma.attempt.findUnique.mockResolvedValue(mockAttempt);
      prisma.questionOption.findUnique.mockResolvedValue({
        id: 'opt-a',
        isCorrect: true,
        questionId: 'other-q', // mismatch
      });

      await expect(
        service.submitAnswer(mockUserId, mockAttemptId, baseDto),
      ).rejects.toThrow('Opción inválida');
    });
  });

  // ==========================================================================
  // submitAnswer — happy path (no last question)
  // ==========================================================================
  describe('submitAnswer — happy path (mid quiz)', () => {
    it('should process correct answer, increment streak, and return next question', async () => {
      prisma.attempt.findUnique.mockResolvedValue(mockAttempt);
      prisma.questionOption.findUnique.mockResolvedValue({
        id: 'opt-a',
        isCorrect: true,
        questionId: 'q1',
      });
      prisma.questionOption.findFirst.mockResolvedValue({ id: 'opt-a' });
      prisma.attemptAnswer.update.mockResolvedValue({});
      prisma.attempt.update.mockResolvedValue(mockAttempt);
      prisma.question.findUnique.mockResolvedValue({
        ...mockQuestion,
        id: 'q2',
        code: 'JS-Q-002',
      });

      const result = await service.submitAnswer(mockUserId, mockAttemptId, {
        questionId: 'q1',
        optionId: 'opt-a',
        reactionTimeMs: 3000,
      });

      expect(result.isCorrect).toBe(true);
      expect(result.newStreak).toBe(1);
      expect(result.scoreDelta).toBeGreaterThan(0);
      expect(result.livesLeft).toBe(3);
      expect(result.finished).toBe(false);
      expect(result.nextQuestion).not.toBeNull();
    });

    it('should process incorrect answer, reset streak, lose life', async () => {
      const attemptWithStreak = {
        ...mockAttempt,
        streak: 3,
        lives: 3,
      };
      prisma.attempt.findUnique.mockResolvedValue(attemptWithStreak);
      prisma.questionOption.findUnique.mockResolvedValue({
        id: 'opt-a',
        isCorrect: false,
        questionId: 'q1',
      });
      prisma.questionOption.findFirst.mockResolvedValue({ id: 'opt-b' });
      prisma.attemptAnswer.update.mockResolvedValue({});
      prisma.attempt.update.mockResolvedValue(attemptWithStreak);
      prisma.question.findUnique.mockResolvedValue({
        ...mockQuestion,
        id: 'q2',
      });

      const result = await service.submitAnswer(mockUserId, mockAttemptId, {
        questionId: 'q1',
        optionId: 'opt-a',
        reactionTimeMs: 3000,
      });

      expect(result.isCorrect).toBe(false);
      expect(result.newStreak).toBe(0);
      expect(result.scoreDelta).toBe(0);
      expect(result.livesLeft).toBe(2);
    });
  });

  // ==========================================================================
  // abandon
  // ==========================================================================
  describe('abandon', () => {
    it('should mark attempt as ABANDONED', async () => {
      prisma.attempt.findUnique.mockResolvedValue(mockAttempt);
      prisma.attempt.update.mockResolvedValue({});

      const result = await service.abandon(mockUserId, mockAttemptId);

      expect(prisma.attempt.update).toHaveBeenCalledWith({
        where: { id: mockAttemptId },
        data: {
          status: 'ABANDONED',
          finishedAt: expect.any(Date),
        },
      });
      expect(result.success).toBe(true);
      expect(result.status).toBe('ABANDONED');
    });

    it('should throw if attempt is already completed', async () => {
      prisma.attempt.findUnique.mockResolvedValue({
        ...mockAttempt,
        status: 'COMPLETED',
      });

      await expect(
        service.abandon(mockUserId, mockAttemptId),
      ).rejects.toThrow();
    });
  });

  // ==========================================================================
  // getResult / getReview — guards
  // ==========================================================================
  describe('getResult', () => {
    it('should throw if attempt still in progress', async () => {
      prisma.attempt.findUnique.mockResolvedValue(mockAttempt);

      await expect(
        service.getResult(mockUserId, mockAttemptId),
      ).rejects.toThrow('El intento aún no ha finalizado');
    });
  });

  describe('getReview', () => {
    it('should throw if attempt still in progress', async () => {
      prisma.attempt.findUnique.mockResolvedValue(mockAttempt);

      await expect(
        service.getReview(mockUserId, mockAttemptId),
      ).rejects.toThrow('El intento aún no ha finalizado');
    });
  });
});
