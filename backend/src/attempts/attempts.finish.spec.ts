jest.mock('@nestjs/config', () => ({
  ConfigService: class MockConfigService {},
}));

import { Test, TestingModule } from '@nestjs/testing';
import { AttemptsService } from './attempts.service';
import { PrismaService } from '../prisma/prisma.service';
import { AchievementsService } from '../achievements/achievements.service';

describe('AttemptsService — finish path', () => {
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
    secondsPerQuestion: 30,
    xpReward: 300,
    coinReward: 50,
    requiredAccuracy: 80,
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
    quizzesStarted: 1,
    accuracyAvg: 0,
    avgTimePerQuestion: 0,
    bestStreak: 0,
    streakDays: 0,
  };

  const makeAttemptInProgress = () => ({
    id: mockAttemptId,
    userId: mockUserId,
    quizId: mockQuizId,
    status: 'IN_PROGRESS',
    currentQuestionIndex: 1,
    lives: 3,
    streak: 2,
    bestStreak: 2,
    multiplier: 2.0,
    liveScore: 100,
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
    startedAt: new Date(Date.now() - 5000),
    finishedAt: null,
    quiz: mockQuiz,
    answers: [
      { id: 'aa-1', questionId: 'q1', order: 0, selectedOptionId: 'opt-a', isCorrect: true, reactionTimeMs: 2000, timeExpired: false, answeredAt: new Date() },
      { id: 'aa-2', questionId: 'q2', order: 1, selectedOptionId: 'opt-b', isCorrect: true, reactionTimeMs: 2000, timeExpired: false, answeredAt: new Date() },
    ],
    user: { id: mockUserId, userStats: mockUserStats },
  });

  const makeAttemptCompletedPendingFinalize = (correctCount: number) => {
    const answers = [
      { id: 'aa-1', questionId: 'q1', order: 0, selectedOptionId: 'opt-a', isCorrect: correctCount >= 1, reactionTimeMs: 2000, timeExpired: false, answeredAt: new Date() },
      { id: 'aa-2', questionId: 'q2', order: 1, selectedOptionId: 'opt-b', isCorrect: correctCount >= 2, reactionTimeMs: 2000, timeExpired: false, answeredAt: new Date() },
    ];
    return {
      ...makeAttemptInProgress(),
      status: 'COMPLETED',
      totalScore: null, // aún no finalizado
      finishedAt: new Date(),
      answers,
      user: { id: mockUserId, userStats: { ...mockUserStats } },
    };
  };

  beforeEach(async () => {
    prisma = {
      attempt: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      userStats: { update: jest.fn() },
      $transaction: jest.fn(),
      $queryRaw: jest.fn(),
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
  // 1) Victory at 100% → S+ rank, full XP, coins
  // ==========================================================================
  it('should finalize a victory at 100% accuracy with S+ rank', async () => {
    let callCount = 0;
    prisma.attempt.findUnique.mockImplementation(() => {
      callCount++;
      if (callCount === 1) return Promise.resolve(makeAttemptInProgress());
      return Promise.resolve(makeAttemptCompletedPendingFinalize(2)); // 2/2 correct
    });

    prisma.attempt.update.mockResolvedValue({});

    prisma.$transaction.mockImplementation(async (fn: any) => {
      return fn({
        userStats: { update: jest.fn().mockResolvedValue({}) },
        attempt: {
          update: jest.fn().mockResolvedValue({
            ...makeAttemptCompletedPendingFinalize(2),
            totalScore: 100,
            accuracy: 100,
            correctCount: 2,
            wrongCount: 0,
            timeSpentMs: 5000,
            rank: 'S+',
            xpEarned: 300, // 300 * 100/100
            coinsEarned: 50,
            levelBefore: 1,
            levelAfter: 1,
            isVictory: true,
          }),
        },
      });
    });

    prisma.$queryRaw.mockResolvedValue([{ count: BigInt(1) }]);

    const result = await service.finish(mockUserId, mockAttemptId);

    expect(result.rank).toBe('S+');
    expect(result.accuracy).toBe(100);
    expect(result.xpEarned).toBe(300);
    expect(result.coinsEarned).toBe(50);
    expect(result.isVictory).toBe(true);
    expect(result.levelBefore).toBe(1);
    expect(result.levelAfter).toBe(1);
    expect(result.leveledUp).toBe(false);
  });

  // ==========================================================================
  // 2) Defeat at 0% → C rank, 20% XP, 0 coins
  // ==========================================================================
  it('should finalize a defeat at 0% accuracy with C rank and no coins', async () => {
    let callCount = 0;
    prisma.attempt.findUnique.mockImplementation(() => {
      callCount++;
      if (callCount === 1) return Promise.resolve(makeAttemptInProgress());
      return Promise.resolve(makeAttemptCompletedPendingFinalize(0)); // 0/2 correct
    });

    prisma.attempt.update.mockResolvedValue({});

    prisma.$transaction.mockImplementation(async (fn: any) => {
      return fn({
        userStats: { update: jest.fn().mockResolvedValue({}) },
        attempt: {
          update: jest.fn().mockResolvedValue({
            ...makeAttemptCompletedPendingFinalize(0),
            totalScore: 0,
            accuracy: 0,
            correctCount: 0,
            wrongCount: 2,
            timeSpentMs: 5000,
            rank: 'C',
            xpEarned: 60, // 300 * 0.2 (no victory)
            coinsEarned: 0,
            levelBefore: 1,
            levelAfter: 1,
            isVictory: false,
          }),
        },
      });
    });

    prisma.$queryRaw.mockResolvedValue([{ count: BigInt(1) }]);

    const result = await service.finish(mockUserId, mockAttemptId);

    expect(result.rank).toBe('C');
    expect(result.accuracy).toBe(0);
    expect(result.xpEarned).toBe(60);
    expect(result.coinsEarned).toBe(0);
    expect(result.isVictory).toBe(false);
  });

  // ==========================================================================
  // 3) Idempotency — if attempt already finalized, don't re-apply XP
  // ==========================================================================
  it('should be idempotent if attempt already has totalScore set', async () => {
    const alreadyFinalized = {
      ...makeAttemptCompletedPendingFinalize(2),
      totalScore: 100,
      accuracy: 100,
      correctCount: 2,
      wrongCount: 0,
      timeSpentMs: 5000,
      rank: 'S+',
      xpEarned: 300,
      coinsEarned: 50,
      levelBefore: 1,
      levelAfter: 1,
      isVictory: true,
    };

    let callCount = 0;
    prisma.attempt.findUnique.mockImplementation(() => {
      callCount++;
      if (callCount === 1) return Promise.resolve(makeAttemptInProgress());
      return Promise.resolve(alreadyFinalized);
    });

    prisma.attempt.update.mockResolvedValue({});

    const result = await service.finish(mockUserId, mockAttemptId);

    // NO debe llamar $transaction (no re-aplica XP)
    expect(prisma.$transaction).not.toHaveBeenCalled();
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
    expect(achievements.checkAndUnlockAchievements).not.toHaveBeenCalled();

    // Pero SÍ devuelve el resultado existente
    expect(result.totalScore).toBe(100);
    expect(result.rank).toBe('S+');
    expect(result.xpEarned).toBe(300);
  });

  // ==========================================================================
  // 4) Level up when XP crosses threshold
  // ==========================================================================
  it('should level up when XP crosses the threshold', async () => {
    const statsAlmostMax = {
      ...mockUserStats,
      level: 5,
      currentLevelXp: 4900, // casi 5000
      xpToNextLevel: 5000,
    };

    const attemptInProgress = {
      ...makeAttemptInProgress(),
      user: { id: mockUserId, userStats: statsAlmostMax },
    };

    const attemptCompleted = {
      ...makeAttemptCompletedPendingFinalize(2),
      user: { id: mockUserId, userStats: statsAlmostMax },
    };

    let callCount = 0;
    prisma.attempt.findUnique.mockImplementation(() => {
      callCount++;
      if (callCount === 1) return Promise.resolve(attemptInProgress);
      return Promise.resolve(attemptCompleted);
    });

    prisma.attempt.update.mockResolvedValue({});

    prisma.$transaction.mockImplementation(async (fn: any) => {
      return fn({
        userStats: { update: jest.fn().mockResolvedValue({}) },
        attempt: {
          update: jest.fn().mockResolvedValue({
            ...attemptCompleted,
            totalScore: 100,
            accuracy: 100,
            correctCount: 2,
            wrongCount: 0,
            timeSpentMs: 5000,
            rank: 'S+',
            xpEarned: 300, // +300 → 4900+300 = 5200 → level up
            coinsEarned: 50,
            levelBefore: 5,
            levelAfter: 6,
            isVictory: true,
          }),
        },
      });
    });

    prisma.$queryRaw.mockResolvedValue([{ count: BigInt(1) }]);

    const result = await service.finish(mockUserId, mockAttemptId);

    expect(result.levelBefore).toBe(5);
    expect(result.levelAfter).toBe(6);
    expect(result.leveledUp).toBe(true);
  });

  // ==========================================================================
  // 5) finish throws if already COMPLETED
  // ==========================================================================
  it('should throw if attempt is already COMPLETED', async () => {
    prisma.attempt.findUnique.mockResolvedValue({
      ...makeAttemptInProgress(),
      status: 'COMPLETED',
    });

    await expect(
      service.finish(mockUserId, mockAttemptId),
    ).rejects.toThrow();
  });
});
