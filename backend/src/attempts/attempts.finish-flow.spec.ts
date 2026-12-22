jest.mock('@nestjs/config', () => ({
  ConfigService: class MockConfigService {},
}));

import { Test, TestingModule } from '@nestjs/testing';
import { AttemptsService } from './attempts.service';
import { PrismaService } from '../prisma/prisma.service';
import { AchievementsService } from '../achievements/achievements.service';

describe('AttemptsService — finish-flow (covers missing branches)', () => {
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

  const makeAnswer = (id: string, questionId: string, order: number, opts: {
    selected?: string | null;
    correct?: boolean;
    answered?: boolean;
  } = {}) => ({
    id,
    questionId,
    order,
    selectedOptionId: opts.selected ?? null,
    isCorrect: opts.correct ?? false,
    reactionTimeMs: opts.answered ? 2000 : 0,
    timeExpired: false,
    answeredAt: opts.answered ? new Date() : null,
  });

  const mockQuestion = {
    id: 'q1',
    code: 'JS-Q-001',
    type: 'MCQ_4',
    prompt: 'Test?',
    codeBlockLanguage: null,
    codeBlockContent: null,
    difficulty: 'INTERMEDIO',
    options: [
      { id: 'opt-a', label: 'A', text: 'A' },
      { id: 'opt-b', label: 'B', text: 'B' },
      { id: 'opt-c', label: 'C', text: 'C' },
      { id: 'opt-d', label: 'D', text: 'D' },
    ],
  };

  const makeAttempt = (overrides: any = {}) => ({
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
    startedAt: new Date(Date.now() - 5000),
    finishedAt: null,
    quiz: mockQuiz,
    answers: [
      makeAnswer('aa-1', 'q1', 0),
      makeAnswer('aa-2', 'q2', 1),
    ],
    user: { id: mockUserId, userStats: { ...mockUserStats } },
    ...overrides,
  });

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
      question: { findUnique: jest.fn(), findMany: jest.fn() },
      questionOption: { findUnique: jest.fn(), findFirst: jest.fn() },
      userStats: {
        upsert: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
        findUnique: jest.fn(),
      },
      $transaction: jest.fn(async (ops) => {
        if (typeof ops === 'function') return ops(prisma);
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

  afterEach(() => jest.clearAllMocks());

  // ==========================================================================
  // Test 1: submitAnswer cuando es la última pregunta → COMPLETED
  // ==========================================================================
  it('should mark attempt as COMPLETED when answering last question correctly', async () => {
    const attempt = makeAttempt({
      currentQuestionIndex: 1, // last question
      answers: [
        makeAnswer('aa-1', 'q1', 0, { selected: 'opt-a', correct: true, answered: true }),
        makeAnswer('aa-2', 'q2', 1), // current
      ],
    });
    const completedAttempt = { ...attempt, status: 'COMPLETED', finishedAt: new Date() };

    prisma.attempt.findUnique
      .mockResolvedValueOnce(attempt)         // loadAttempt
      .mockResolvedValueOnce(completedAttempt); // finalizeAttempt refetch
    prisma.questionOption.findUnique.mockResolvedValue({ id: 'opt-b', isCorrect: true, questionId: 'q2' });
    prisma.questionOption.findFirst.mockResolvedValue({ id: 'opt-b' });
    prisma.attemptAnswer.update.mockResolvedValue({});
    prisma.attempt.update.mockResolvedValue({});
    prisma.$transaction.mockImplementation(async (fn: any) =>
      fn({
        userStats: { update: jest.fn().mockResolvedValue({}) },
        attempt: {
          update: jest.fn().mockResolvedValue({
            ...completedAttempt,
            totalScore: 200,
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
          }),
        },
      }),
    );

    const result = await service.submitAnswer(mockUserId, mockAttemptId, {
      questionId: 'q2',
      optionId: 'opt-b',
      reactionTimeMs: 2000,
    });

    expect(result.finished).toBe(true);
    expect(prisma.attempt.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'COMPLETED' }),
      }),
    );
    expect(result.isCorrect).toBe(true);
  });

  // ==========================================================================
  // Test 2: submitAnswer con lives=1 + incorrecta → TIMEOUT + xpEarned=0
  // ==========================================================================
  it('should mark TIMEOUT with 0 correct answers when lives hit 0 (xpEarned=0)', async () => {
    const attempt = makeAttempt({
      lives: 1,
      currentQuestionIndex: 0,
      answers: [
        makeAnswer('aa-1', 'q1', 0), // current
        makeAnswer('aa-2', 'q2', 1),
      ],
    });
    const timeoutAttempt = {
      ...attempt,
      status: 'TIMEOUT',
      lives: 0,
      finishedAt: new Date(),
      answers: [
        makeAnswer('aa-1', 'q1', 0, { selected: 'opt-a', correct: false, answered: true }),
        makeAnswer('aa-2', 'q2', 1),
      ],
    };

    prisma.attempt.findUnique
      .mockResolvedValueOnce(attempt)
      .mockResolvedValueOnce(timeoutAttempt);
    prisma.questionOption.findUnique.mockResolvedValue({ id: 'opt-a', isCorrect: false, questionId: 'q1' });
    prisma.questionOption.findFirst.mockResolvedValue({ id: 'opt-b' });
    prisma.attemptAnswer.update.mockResolvedValue({});
    prisma.attempt.update.mockResolvedValue({});
    prisma.$transaction.mockImplementation(async (fn: any) =>
      fn({
        userStats: { update: jest.fn().mockResolvedValue({}) },
        attempt: {
          update: jest.fn().mockResolvedValue({
            ...timeoutAttempt,
            totalScore: 0,
            accuracy: 0,
            correctCount: 0,
            wrongCount: 1,
            timeSpentMs: 5000,
            rank: 'C',
            xpEarned: 0, // finishedProperly=false
            coinsEarned: 0,
            levelBefore: 1,
            levelAfter: 1,
            isVictory: false,
          }),
        },
      }),
    );

    const result = await service.submitAnswer(mockUserId, mockAttemptId, {
      questionId: 'q1',
      optionId: 'opt-a',
      reactionTimeMs: 2000,
    });

    expect(result.finished).toBe(true);
    expect(result.isCorrect).toBe(false);
    expect(prisma.attempt.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'TIMEOUT' }),
      }),
    );
    expect(result.result.xpEarned).toBe(0);
    expect(result.result.coinsEarned).toBe(0);
  });

  // ==========================================================================
  // Test 3: TIMEOUT con correctCount>0 → finishedProperly=true → xpEarned>0
  // ==========================================================================
  it('should mark TIMEOUT but still award XP when correctCount > 0', async () => {
    const attempt = makeAttempt({
      lives: 1,
      currentQuestionIndex: 1,
      answers: [
        makeAnswer('aa-1', 'q1', 0, { selected: 'opt-a', correct: true, answered: true }),
        makeAnswer('aa-2', 'q2', 1), // current, will fail
      ],
    });
    const timeoutAttempt = {
      ...attempt,
      status: 'TIMEOUT',
      lives: 0,
      finishedAt: new Date(),
      answers: [
        makeAnswer('aa-1', 'q1', 0, { selected: 'opt-a', correct: true, answered: true }),
        makeAnswer('aa-2', 'q2', 1, { selected: 'opt-a', correct: false, answered: true }),
      ],
    };

    prisma.attempt.findUnique
      .mockResolvedValueOnce(attempt)
      .mockResolvedValueOnce(timeoutAttempt);
    prisma.questionOption.findUnique.mockResolvedValue({ id: 'opt-a', isCorrect: false, questionId: 'q2' });
    prisma.questionOption.findFirst.mockResolvedValue({ id: 'opt-b' });
    prisma.attemptAnswer.update.mockResolvedValue({});
    prisma.attempt.update.mockResolvedValue({});
    prisma.$transaction.mockImplementation(async (fn: any) =>
      fn({
        userStats: { update: jest.fn().mockResolvedValue({}) },
        attempt: {
          update: jest.fn().mockResolvedValue({
            ...timeoutAttempt,
            totalScore: 100,
            accuracy: 50,
            correctCount: 1, // at least 1 correct
            wrongCount: 1,
            timeSpentMs: 5000,
            rank: 'C',
            xpEarned: 60, // 300 * 0.2 (non-victory)
            coinsEarned: 0,
            levelBefore: 1,
            levelAfter: 1,
            isVictory: false,
          }),
        },
      }),
    );

    const result = await service.submitAnswer(mockUserId, mockAttemptId, {
      questionId: 'q2',
      optionId: 'opt-a',
      reactionTimeMs: 2000,
    });

    expect(result.finished).toBe(true);
    expect(result.result.xpEarned).toBe(60);
  });

  // ==========================================================================
  // Test 4: getResult happy path (COMPLETED)
  // ==========================================================================
  it('should return result for a COMPLETED attempt', async () => {
    const completedAttempt = makeAttempt({
      status: 'COMPLETED',
      totalScore: 200,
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
      lives: 3,
      bestStreak: 2,
      finishedAt: new Date(),
    });
    prisma.attempt.findUnique.mockResolvedValue(completedAttempt);

    const result = await service.getResult(mockUserId, mockAttemptId);

    expect(result.totalScore).toBe(200);
    expect(result.rank).toBe('S+');
    expect(result.xpEarned).toBe(300);
    expect(result.isVictory).toBe(true);
    expect(result.accuracy).toBe(100);
  });

  // ==========================================================================
  // Test 5: getReview happy path
  // ==========================================================================
  it('should return review with questions, options and explanations', async () => {
    const completedAttempt = makeAttempt({
      status: 'COMPLETED',
      totalScore: 200,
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
      finishedAt: new Date(),
      answers: [
        makeAnswer('aa-1', 'q1', 0, { selected: 'opt-b', correct: true, answered: true }),
        makeAnswer('aa-2', 'q2', 1, { selected: 'opt-a', correct: true, answered: true }),
      ],
    });
    prisma.attempt.findUnique.mockResolvedValue(completedAttempt);
    prisma.question.findMany.mockResolvedValue([
      {
        id: 'q1',
        code: 'JS-Q-001',
        prompt: 'Question 1',
        codeBlockLanguage: null,
        codeBlockContent: null,
        explanation: 'Explanation 1',
        difficulty: 'INTERMEDIO',
        options: [
          { id: 'opt-a', label: 'A', text: 'A', isCorrect: false, explanation: null },
          { id: 'opt-b', label: 'B', text: 'B', isCorrect: true, explanation: 'Because B' },
        ],
      },
      {
        id: 'q2',
        code: 'JS-Q-002',
        prompt: 'Question 2',
        codeBlockLanguage: null,
        codeBlockContent: null,
        explanation: 'Explanation 2',
        difficulty: 'INTERMEDIO',
        options: [
          { id: 'opt-a', label: 'A', text: 'A', isCorrect: true, explanation: 'Because A' },
          { id: 'opt-b', label: 'B', text: 'B', isCorrect: false, explanation: null },
        ],
      },
    ]);

    const result = await service.getReview(mockUserId, mockAttemptId);

    expect(result.questions).toHaveLength(2);
    expect(result.questions[0].isCorrect).toBe(true);
    expect(result.questions[0].selectedOption?.label).toBe('B');
    expect(result.questions[0].correctOption?.label).toBe('B');
    expect(result.questions[0].explanation).toBe('Explanation 1');
    expect(result.questions[1].selectedOption?.label).toBe('A');
    expect(result.questions[1].correctOption?.label).toBe('A');
    expect(result.summary.totalScore).toBe(200);
  });

  // ==========================================================================
  // Test 6: getResult TIMEOUT (finishedProperly=false)
  // ==========================================================================
  it('should return result for a TIMEOUT attempt with 0 XP', async () => {
    const timeoutAttempt = makeAttempt({
      status: 'TIMEOUT',
      totalScore: 0,
      accuracy: 0,
      correctCount: 0,
      wrongCount: 1,
      timeSpentMs: 3000,
      rank: 'C',
      xpEarned: 0,
      coinsEarned: 0,
      levelBefore: 1,
      levelAfter: 1,
      isVictory: false,
      finishedAt: new Date(),
    });
    prisma.attempt.findUnique.mockResolvedValue(timeoutAttempt);

    const result = await service.getResult(mockUserId, mockAttemptId);

    expect(result.status).toBe('TIMEOUT');
    expect(result.xpEarned).toBe(0);
    expect(result.isVictory).toBe(false);
    expect(result.rank).toBe('C');
  });
});
