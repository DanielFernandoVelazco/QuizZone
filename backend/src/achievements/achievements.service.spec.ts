import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AchievementsService } from './achievements.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AchievementsService', () => {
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

  const mockAchievements = [
    {
      id: 'ach-1',
      code: 'FIRST_QUIZ',
      name: 'Primer Paso',
      description: 'Completa tu primer quiz',
      criteria: { type: 'QUIZZES_COMPLETED', target: 1 },
      rarity: 'COMMON',
      level: 1,
      ap: 25,
      category: 'PROGRESSION',
      icon: 'play_circle',
      isSecret: false,
      rewards: { xp: 100, coins: 20 },
      earnedByPercent: 95,
      createdAt: new Date(),
    },
    {
      id: 'ach-2',
      code: 'SCHOLAR_10',
      name: 'Erudito',
      description: 'Completa 10 quizzes',
      criteria: { type: 'QUIZZES_COMPLETED', target: 10 },
      rarity: 'RARE',
      level: 2,
      ap: 100,
      category: 'PROGRESSION',
      icon: 'school',
      isSecret: false,
      rewards: { xp: 500, coins: 75 },
      earnedByPercent: 20,
      createdAt: new Date(),
    },
    {
      id: 'ach-3',
      code: 'STREAK_7',
      name: 'Racha de Fuego',
      description: 'Mantén una racha de 7',
      criteria: { type: 'BEST_STREAK', target: 7 },
      rarity: 'RARE',
      level: 1,
      ap: 75,
      category: 'SPEED',
      icon: 'local_fire_department',
      isSecret: false,
      rewards: { xp: 250, coins: 50 },
      earnedByPercent: 32,
      createdAt: new Date(),
    },
  ];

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
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AchievementsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AchievementsService>(AchievementsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // listAll
  // ==========================================================================
  describe('listAll', () => {
    it('should return all achievements with dynamic state (unlocked/in-progress/locked)', async () => {
      prisma.achievement.findMany.mockResolvedValue(mockAchievements);
      prisma.userAchievement.findMany.mockResolvedValue([
        {
          achievementId: 'ach-1',
          state: 'UNLOCKED',
          progress: 1,
          target: 1,
          isFeatured: true,
          unlockedAt: new Date(),
        },
        {
          achievementId: 'ach-2',
          state: 'IN_PROGRESS',
          progress: 3,
          target: 10,
          isFeatured: false,
          unlockedAt: null,
        },
      ]);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.listAll('user-1');

      expect(result).toHaveLength(3);
      // ach-1: unlocked
      expect(result[0].state).toBe('UNLOCKED');
      expect(result[0].isFeatured).toBe(true);
      // ach-2: in progress (3/10 quizzes)
      expect(result[1].state).toBe('IN_PROGRESS');
      expect(result[1].progress).toBe(3);
      expect(result[1].target).toBe(10);
      // ach-3: streak 5/7 → in progress
      expect(result[2].state).toBe('IN_PROGRESS');
      expect(result[2].progress).toBe(5);
      expect(result[2].target).toBe(7);
    });

    it('should return LOCKED state if stats are null', async () => {
      prisma.achievement.findMany.mockResolvedValue([mockAchievements[0]]);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.findUnique.mockResolvedValue(null);

      const result = await service.listAll('user-1');

      expect(result[0].state).toBe('LOCKED');
      expect(result[0].progress).toBe(0);
      expect(result[0].target).toBe(1);
    });

    it('should return empty array if no achievements exist', async () => {
      prisma.achievement.findMany.mockResolvedValue([]);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.listAll('user-1');

      expect(result).toEqual([]);
    });
  });

  // ==========================================================================
  // getOne
  // ==========================================================================
  describe('getOne', () => {
    it('should return single achievement with dynamic state', async () => {
      prisma.achievement.findUnique.mockResolvedValue(mockAchievements[0]);
      prisma.userAchievement.findUnique.mockResolvedValue(null); // no ua → undefined
      prisma.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.getOne('user-1', 'FIRST_QUIZ');

      expect(result.code).toBe('FIRST_QUIZ');
      expect(result.state).toBe('IN_PROGRESS'); // progress=3, target=1 → capped at 1 → >= target → IN_PROGRESS in evaluator
    });

    it('should throw NotFoundException if achievement does not exist', async () => {
      prisma.achievement.findUnique.mockResolvedValue(null);

      await expect(
        service.getOne('user-1', 'NOEXISTE'),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.getOne('user-1', 'NOEXISTE'),
      ).rejects.toThrow('Achievement "NOEXISTE" no encontrado');
    });
  });

  // ==========================================================================
  // getSummary
  // ==========================================================================
  describe('getSummary', () => {
    it('should return summary counts and totalAp from unlocked', async () => {
      prisma.achievement.findMany.mockResolvedValue(mockAchievements);
      prisma.userAchievement.findMany.mockResolvedValue([
        {
          achievementId: 'ach-1',
          state: 'UNLOCKED',
          progress: 1,
          target: 1,
          isFeatured: true,
          unlockedAt: new Date(),
        },
        {
          achievementId: 'ach-2',
          state: 'IN_PROGRESS',
          progress: 3,
          target: 10,
          isFeatured: false,
          unlockedAt: null,
        },
      ]);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.getSummary('user-1');

      expect(result.total).toBe(3);
      expect(result.unlocked).toBe(1);
      expect(result.inProgress).toBe(2); // ach-2 and ach-3 both in progress
      expect(result.locked).toBe(0);
      expect(result.totalAp).toBe(25); // only ach-1 unlocked (ap 25)
      expect(result.byRarity.COMMON).toBe(1);
      expect(result.byRarity.RARE).toBe(2);
      expect(result.featured).toHaveLength(1);
    });
  });

  // ==========================================================================
  // toggleFeatured
  // ==========================================================================
  describe('toggleFeatured', () => {
    it('should toggle isFeatured from false to true', async () => {
      prisma.userAchievement.findUnique.mockResolvedValue({
        id: 'ua-1',
        state: 'UNLOCKED',
        isFeatured: false,
      });
      prisma.userAchievement.update.mockResolvedValue({
        id: 'ua-1',
        isFeatured: true,
      });

      const result = await service.toggleFeatured('user-1', 'ach-1');

      expect(prisma.userAchievement.update).toHaveBeenCalledWith({
        where: { id: 'ua-1' },
        data: { isFeatured: true },
      });
      expect(result.isFeatured).toBe(true);
    });

    it('should toggle isFeatured from true to false', async () => {
      prisma.userAchievement.findUnique.mockResolvedValue({
        id: 'ua-1',
        state: 'UNLOCKED',
        isFeatured: true,
      });
      prisma.userAchievement.update.mockResolvedValue({
        id: 'ua-1',
        isFeatured: false,
      });

      const result = await service.toggleFeatured('user-1', 'ach-1');

      expect(result.isFeatured).toBe(false);
    });

    it('should throw NotFoundException if achievement not unlocked', async () => {
      prisma.userAchievement.findUnique.mockResolvedValue({
        id: 'ua-1',
        state: 'IN_PROGRESS',
        isFeatured: false,
      });

      await expect(
        service.toggleFeatured('user-1', 'ach-1'),
      ).rejects.toThrow('Solo puedes destacar achievements desbloqueados');
      expect(prisma.userAchievement.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if userAchievement does not exist', async () => {
      prisma.userAchievement.findUnique.mockResolvedValue(null);

      await expect(
        service.toggleFeatured('user-1', 'ach-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ==========================================================================
  // checkAndUnlockAchievements
  // ==========================================================================
  describe('checkAndUnlockAchievements', () => {
    const context = {
      accuracy: 100,
      correctCount: 5,
      bestStreak: 7,
      categoriesPlayed: 2,
      playedAt: new Date('2026-12-17T15:00:00Z'),
      isVictory: true,
    };

    it('should unlock achievement when criteria is met and sum rewards', async () => {
      prisma.achievement.findMany.mockResolvedValue([mockAchievements[0]]); // FIRST_QUIZ
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.findUnique.mockResolvedValue({
        ...mockStats,
        quizzesCompleted: 1, // ya completó (incluye actual)
      });
      prisma.userAchievement.create.mockResolvedValue({});
      prisma.userStats.update.mockResolvedValue({});

      const result = await service.checkAndUnlockAchievements('user-1', context);

      expect(result).toHaveLength(1);
      expect(result[0].code).toBe('FIRST_QUIZ');
      expect(result[0].rewards.xp).toBe(100);
      expect(result[0].rewards.coins).toBe(20);

      // Verificar creación y actualización de stats
      expect(prisma.userAchievement.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: 'user-1',
          achievementId: 'ach-1',
          state: 'UNLOCKED',
        }),
      });
      expect(prisma.userStats.update).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        data: expect.objectContaining({
          pulseCoins: { increment: 20 },
          achievementPoints: { increment: 25 },
        }),
      });
    });

    it('should skip already unlocked achievements', async () => {
      prisma.achievement.findMany.mockResolvedValue([mockAchievements[0]]);
      prisma.userAchievement.findMany.mockResolvedValue([
        {
          achievementId: 'ach-1',
          state: 'UNLOCKED',
          progress: 1,
          target: 1,
        },
      ]);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.checkAndUnlockAchievements('user-1', context);

      expect(result).toEqual([]);
      expect(prisma.userAchievement.create).not.toHaveBeenCalled();
      expect(prisma.userAchievement.update).not.toHaveBeenCalled();
      expect(prisma.userStats.update).not.toHaveBeenCalled();
    });

    it('should update progress (IN_PROGRESS) without unlocking when criteria not met', async () => {
      // SCHOLAR_10 requires 10 quizzes, user has 3 → in progress
      prisma.achievement.findMany.mockResolvedValue([mockAchievements[1]]);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.checkAndUnlockAchievements('user-1', context);

      expect(result).toEqual([]); // no unlock
      expect(prisma.userAchievement.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          state: 'IN_PROGRESS',
          progress: 3,
          target: 10,
        }),
      });
      // No debe actualizar userStats (no se desbloqueó)
      expect(prisma.userStats.update).not.toHaveBeenCalled();
    });

    it('should update existing userAchievement when in-progress already exists', async () => {
      prisma.achievement.findMany.mockResolvedValue([mockAchievements[1]]);
      prisma.userAchievement.findMany.mockResolvedValue([
        {
          id: 'ua-existing',
          achievementId: 'ach-2',
          state: 'IN_PROGRESS',
          progress: 2,
          target: 10,
        },
      ]);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);

      await service.checkAndUnlockAchievements('user-1', context);

      expect(prisma.userAchievement.update).toHaveBeenCalledWith({
        where: { id: 'ua-existing' },
        data: expect.objectContaining({
          progress: 3,
          target: 10,
        }),
      });
      expect(prisma.userAchievement.create).not.toHaveBeenCalled();
    });

    it('should level up when XP crosses threshold after unlock', async () => {
      // FIRST_QUIZ gives +100 XP. User has 4900 XP → crosses 5000 → level up
      prisma.achievement.findMany.mockResolvedValue([mockAchievements[0]]);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.findUnique.mockResolvedValue({
        ...mockStats,
        level: 4,
        currentLevelXp: 4900,
        xpToNextLevel: 5000,
        quizzesCompleted: 1,
      });
      prisma.userAchievement.create.mockResolvedValue({});
      prisma.userStats.update.mockResolvedValue({});

      await service.checkAndUnlockAchievements('user-1', context);

      // Verificar que el update incluye level 5 y currentLevelXp 0 (4900 + 100 = 5000 → level up)
      const updateCall = prisma.userStats.update.mock.calls[0][0];
      expect(updateCall.data.level).toBe(5);
      expect(updateCall.data.currentLevelXp).toBe(0);
    });

    it('should return empty array if no achievements exist', async () => {
      prisma.achievement.findMany.mockResolvedValue([]);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.checkAndUnlockAchievements('user-1', context);

      expect(result).toEqual([]);
    });

    it('should return empty array if userStats does not exist', async () => {
      prisma.achievement.findMany.mockResolvedValue(mockAchievements);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.findUnique.mockResolvedValue(null);

      const result = await service.checkAndUnlockAchievements('user-1', context);

      expect(result).toEqual([]);
      expect(prisma.userAchievement.create).not.toHaveBeenCalled();
    });

    it('should unlock BEST_STREAK when context.bestStreak meets criteria', async () => {
      // STREAK_7 requires bestStreak >= 7, context has 7
      prisma.achievement.findMany.mockResolvedValue([mockAchievements[2]]);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.findUnique.mockResolvedValue({
        ...mockStats,
        bestStreak: 5, // stats says 5, but context says 7 → should use max
      });
      prisma.userAchievement.create.mockResolvedValue({});
      prisma.userStats.update.mockResolvedValue({});

      const result = await service.checkAndUnlockAchievements('user-1', context);

      expect(result).toHaveLength(1);
      expect(result[0].code).toBe('STREAK_7');
    });
  });
});
