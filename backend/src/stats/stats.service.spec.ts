import { Test, TestingModule } from '@nestjs/testing';
import { StatsService } from './stats.service';
import { PrismaService } from '../prisma/prisma.service';

describe('StatsService', () => {
  let service: StatsService;
  let prisma: any;

  const mockUser = {
    id: 'user-1',
    email: 'test@test.com',
    username: 'testuser',
    displayName: 'Test User',
    bio: 'Bio test',
    avatarUrl: null,
    role: 'USER',
    isVerified: false,
    isOnline: true,
    createdAt: new Date('2026-01-01'),
  };

  const mockStats = {
    id: 'stats-1',
    userId: 'user-1',
    level: 5,
    totalXp: 3000,
    currentLevelXp: 1500,
    xpToNextLevel: 5000,
    pulseCoins: 200,
    achievementPoints: 675,
    streakDays: 3,
    bestStreak: 5,
    accuracyAvg: 90,
    quizzesCompleted: 3,
    quizzesStarted: 4,
    avgTimePerQuestion: 6.5,
    updatedAt: new Date(),
  };

  const mockAttempts = [
    {
      id: 'att-1',
      status: 'COMPLETED',
      rank: 'S+',
      accuracy: 100,
      totalScore: 200,
      xpEarned: 300,
      isVictory: true,
      finishedAt: new Date(),
      quiz: {
        slug: 'es-modern-js',
        title: 'JavaScript',
        category: { slug: 'tecnologia', name: 'Tecnología' },
      },
    },
  ];

  beforeEach(async () => {
    prisma = {
      user: { findUnique: jest.fn() },
      userStats: { findUnique: jest.fn() },
      attempt: { findMany: jest.fn() },
      userAchievement: { count: jest.fn() },
      $queryRaw: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StatsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<StatsService>(StatsService);
  });

  afterEach(() => jest.clearAllMocks());

  // ==========================================================================
  // getFullProfile
  // ==========================================================================
  describe('getFullProfile', () => {
    it('should return full profile with all data', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);
      prisma.attempt.findMany.mockResolvedValue(mockAttempts);
      prisma.$queryRaw.mockResolvedValue([
        {
          category_slug: 'tecnologia',
          category_name: 'Tecnología',
          category_icon: 'terminal',
          accuracy: 86.7,
          attempts: BigInt(3),
        },
      ]);
      prisma.userAchievement.count.mockResolvedValue(3);

      const result = await service.getFullProfile('user-1');

      expect(result).not.toBeNull();
      expect(result!.user.username).toBe('testuser');
      expect(result!.stats?.level).toBe(5);
      expect(result!.stats?.rankTitle).toBe('Aventurero');
      expect(result!.stats?.totalBadgesUnlocked).toBe(3);
      expect(result!.stats?.xpProgress).toEqual({
        current: 1500,
        needed: 5000,
        percent: 30,
      });
      expect(result!.categoryMastery).toHaveLength(1);
      expect(result!.categoryMastery[0]).toEqual({
        categorySlug: 'tecnologia',
        categoryName: 'Tecnología',
        categoryIcon: 'terminal',
        accuracy: 86.7,
        masteryLevel: 'Avanzado',
        attempts: 3,
      });
      expect(result!.recentMatches).toHaveLength(1);
    });

    it('should return null if user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.userStats.findUnique.mockResolvedValue(null);
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.$queryRaw.mockResolvedValue([]);
      prisma.userAchievement.count.mockResolvedValue(0);

      const result = await service.getFullProfile('noexiste');

      expect(result).toBeNull();
    });

    it('should return stats as null if user has no stats', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.userStats.findUnique.mockResolvedValue(null);
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.$queryRaw.mockResolvedValue([]);
      prisma.userAchievement.count.mockResolvedValue(0);

      const result = await service.getFullProfile('user-1');

      expect(result).not.toBeNull();
      expect(result!.stats).toBeNull();
      expect(result!.categoryMastery).toEqual([]);
      expect(result!.recentMatches).toEqual([]);
    });

    it('should compute rankTitle correctly for all level ranges', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.$queryRaw.mockResolvedValue([]);
      prisma.userAchievement.count.mockResolvedValue(0);

      const cases: [number, string][] = [
        [1, 'Novato'],
        [4, 'Novato'],
        [5, 'Aventurero'],
        [9, 'Aventurero'],
        [10, 'Veterano'],
        [14, 'Veterano'],
        [15, 'Élite'],
        [19, 'Élite'],
        [20, 'Maestro'],
        [29, 'Maestro'],
        [30, 'Leyenda'],
        [49, 'Leyenda'],
        [50, 'Gran Maestro Cósmico'],
        [100, 'Gran Maestro Cósmico'],
      ];

      for (const [level, expected] of cases) {
        prisma.userStats.findUnique.mockResolvedValue({ ...mockStats, level });
        const result = await service.getFullProfile('user-1');
        expect(result!.stats?.rankTitle).toBe(expected);
      }
    });

    it('should compute masteryLevel correctly for all accuracy ranges', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.userAchievement.count.mockResolvedValue(0);

      const cases: [number, string][] = [
        [95, 'Maestro'],
        [90, 'Maestro'],
        [89, 'Avanzado'],
        [75, 'Avanzado'],
        [74, 'Intermedio'],
        [60, 'Intermedio'],
        [59, 'Principiante'],
        [30, 'Principiante'],
      ];

      for (const [accuracy, expected] of cases) {
        prisma.$queryRaw.mockResolvedValue([
          {
            category_slug: 'tec',
            category_name: 'Tecnología',
            category_icon: 'terminal',
            accuracy,
            attempts: BigInt(1),
          },
        ]);
        const result = await service.getFullProfile('user-1');
        expect(result!.categoryMastery[0].masteryLevel).toBe(expected);
      }
    });
  });

  // ==========================================================================
  // getKpis
  // ==========================================================================
  describe('getKpis', () => {
    it('should return KPIs when stats exist', async () => {
      prisma.userStats.findUnique.mockResolvedValue(mockStats);
      prisma.attempt.findMany.mockResolvedValue([
        { correctCount: 4, timeSpentMs: 10000 },
        { correctCount: 5, timeSpentMs: 15000 },
      ]);
      prisma.$queryRaw.mockResolvedValue([{ count: BigInt(2) }]);

      const result = await service.getKpis('user-1');

      expect(result.level).toBe(5);
      expect(result.totalXp).toBe(3000);
      expect(result.quizzesCompleted).toBe(3);
      expect(result.accuracyAvg).toBe(90);
      expect(result.categoriesPlayed).toBe(2);
      expect(result.totalCorrectAnswers).toBe(9);
      expect(result.totalTimePlayedMs).toBe(25000);
    });

    it('should return zeros when user has no stats', async () => {
      prisma.userStats.findUnique.mockResolvedValue(null);
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.$queryRaw.mockResolvedValue([{ count: BigInt(0) }]);

      const result = await service.getKpis('user-1');

      expect(result).toEqual({
        level: 1,
        totalXp: 0,
        pulseCoins: 0,
        achievementPoints: 0,
        streakDays: 0,
        bestStreak: 0,
        accuracyAvg: 0,
        quizzesCompleted: 0,
        quizzesStarted: 0,
        avgTimePerQuestion: 0,
        categoriesPlayed: 0,
        totalCorrectAnswers: 0,
        totalTimePlayedMs: 0,
      });
    });

    it('should handle null correctCount and timeSpent in attempts', async () => {
      prisma.userStats.findUnique.mockResolvedValue(mockStats);
      prisma.attempt.findMany.mockResolvedValue([
        { correctCount: null, timeSpentMs: null },
        { correctCount: 2, timeSpentMs: 5000 },
      ]);
      prisma.$queryRaw.mockResolvedValue([{ count: BigInt(1) }]);

      const result = await service.getKpis('user-1');

      expect(result.totalCorrectAnswers).toBe(2);
      expect(result.totalTimePlayedMs).toBe(5000);
    });

    it('should round accuracy and avgTime to 1 decimal', async () => {
      prisma.userStats.findUnique.mockResolvedValue({
        ...mockStats,
        accuracyAvg: 86.666666,
        avgTimePerQuestion: 6.4321,
      });
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.$queryRaw.mockResolvedValue([{ count: BigInt(0) }]);

      const result = await service.getKpis('user-1');

      expect(result.accuracyAvg).toBe(86.7);
      expect(result.avgTimePerQuestion).toBe(6.4);
    });
  });
});
