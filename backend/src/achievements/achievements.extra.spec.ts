import { Test, TestingModule } from '@nestjs/testing';
import { AchievementsService } from './achievements.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AchievementsService — extra branches', () => {
  let service: AchievementsService;
  let prisma: any;

  const mockStats = {
    level: 5,
    totalXp: 3000,
    currentLevelXp: 500,
    xpToNextLevel: 5000,
    quizzesCompleted: 3,
    bestStreak: 5,
    avgTimePerQuestion: 6.5,
    pulseCoins: 200,
    achievementPoints: 0,
  };

  const makeAchievement = (overrides: any = {}) => ({
    id: 'ach-x',
    code: 'TEST_ACH',
    name: 'Test',
    description: 'Test desc',
    criteria: { type: 'QUIZZES_COMPLETED', target: 1 },
    rarity: 'RARE',
    level: 1,
    ap: 50,
    category: 'TEST',
    icon: 'star',
    isSecret: false,
    rewards: { xp: 100, coins: 10 },
    earnedByPercent: 10,
    createdAt: new Date(),
    ...overrides,
  });

  beforeEach(async () => {
    prisma = {
      achievement: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
      },
      userAchievement: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
      },
      userStats: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AchievementsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AchievementsService>(AchievementsService);
  });

  afterEach(() => jest.clearAllMocks());

  // ==========================================================================
  // Test 1: getOne con userAchievement UNLOCKED existente
  // ==========================================================================
  it('should return UNLOCKED state when userAchievement already unlocked', async () => {
    prisma.achievement.findUnique.mockResolvedValue(
      makeAchievement({ code: 'FIRST_QUIZ' }),
    );
    prisma.userAchievement.findUnique.mockResolvedValue({
      state: 'UNLOCKED',
      progress: 1,
      target: 1,
      isFeatured: true,
      unlockedAt: new Date('2026-12-01'),
    });
    prisma.userStats.findUnique.mockResolvedValue(mockStats);

    const result = await service.getOne('user-1', 'FIRST_QUIZ');

    expect(result.state).toBe('UNLOCKED');
    expect(result.progress).toBe(1);
    expect(result.target).toBe(1);
    expect(result.isFeatured).toBe(true);
    expect(result.unlockedAt).toBeTruthy();
  });

  // ==========================================================================
  // Test 2: PERFECT_ATTEMPT criterion
  // ==========================================================================
  it('should unlock PERFECT_ATTEMPT achievement when accuracy is 100', async () => {
    prisma.achievement.findMany.mockResolvedValue([
      makeAchievement({
        id: 'ach-perfect',
        code: 'PERFECT_SCORE',
        criteria: { type: 'PERFECT_ATTEMPT', target: 1 },
        rarity: 'EPIC',
        ap: 150,
        rewards: { xp: 500, coins: 100 },
      }),
    ]);
    prisma.userAchievement.findMany.mockResolvedValue([]);
    prisma.userStats.findUnique.mockResolvedValue(mockStats);
    prisma.userAchievement.create.mockResolvedValue({});
    prisma.userStats.update.mockResolvedValue({});

    const result = await service.checkAndUnlockAchievements('user-1', {
      accuracy: 100,
      correctCount: 5,
      bestStreak: 5,
      categoriesPlayed: 1,
      playedAt: new Date(2026, 11, 17, 15, 0, 0),
      isVictory: true,
    });

    expect(result).toHaveLength(1);
    expect(result[0].code).toBe('PERFECT_SCORE');
    expect(result[0].rewards.xp).toBe(500);
    expect(prisma.userStats.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          pulseCoins: { increment: 100 },
          achievementPoints: { increment: 150 },
        }),
      }),
    );
  });

  // ==========================================================================
  // Test 3: CATEGORIES_PLAYED criterion
  // ==========================================================================
  it('should unlock CATEGORIES_PLAYED achievement when threshold met', async () => {
    prisma.achievement.findMany.mockResolvedValue([
      makeAchievement({
        id: 'ach-poly',
        code: 'POLYMATH',
        criteria: { type: 'CATEGORIES_PLAYED', target: 5 },
        rarity: 'EPIC',
        ap: 300,
        rewards: { xp: 1000, coins: 250 },
      }),
    ]);
    prisma.userAchievement.findMany.mockResolvedValue([]);
    prisma.userStats.findUnique.mockResolvedValue(mockStats);
    prisma.userAchievement.create.mockResolvedValue({});
    prisma.userStats.update.mockResolvedValue({});

    const result = await service.checkAndUnlockAchievements('user-1', {
      accuracy: 85,
      correctCount: 4,
      bestStreak: 4,
      categoriesPlayed: 5, // meets target
      playedAt: new Date(2026, 11, 17, 15, 0, 0),
      isVictory: true,
    });

    expect(result).toHaveLength(1);
    expect(result[0].code).toBe('POLYMATH');
    expect(result[0].ap).toBe(300);
  });

  // ==========================================================================
  // Test 4: TIME_WINDOW criterion
  // ==========================================================================
  it('should unlock TIME_WINDOW achievement when played during window', async () => {
    prisma.achievement.findMany.mockResolvedValue([
      makeAchievement({
        id: 'ach-owl',
        code: 'NIGHT_OWL',
        criteria: { type: 'TIME_WINDOW', from: 2, to: 5 },
        rarity: 'RARE',
        ap: 60,
        rewards: { xp: 200, coins: 40 },
      }),
    ]);
    prisma.userAchievement.findMany.mockResolvedValue([]);
    prisma.userStats.findUnique.mockResolvedValue(mockStats);
    prisma.userAchievement.create.mockResolvedValue({});
    prisma.userStats.update.mockResolvedValue({});

    // 3 AM local time — within [2, 5)
    const playedAt = new Date(2026, 11, 17, 3, 0, 0);

    const result = await service.checkAndUnlockAchievements('user-1', {
      accuracy: 80,
      correctCount: 4,
      bestStreak: 3,
      categoriesPlayed: 1,
      playedAt,
      isVictory: true,
    });

    expect(result).toHaveLength(1);
    expect(result[0].code).toBe('NIGHT_OWL');
  });
});
