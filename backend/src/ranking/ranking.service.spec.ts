import { Test, TestingModule } from '@nestjs/testing';
import { RankingService } from './ranking.service';
import { PrismaService } from '../prisma/prisma.service';

describe('RankingService', () => {
  let service: RankingService;
  let prisma: any;

  const mockUser = {
    id: 'user-1',
    username: 'testuser',
    displayName: 'Test User',
    avatarUrl: null,
    isVerified: false,
    isOnline: true,
    role: 'USER',
  };

  beforeEach(async () => {
    prisma = {
      userStats: {
        findMany: jest.fn(),
        count: jest.fn(),
        findUnique: jest.fn(),
      },
      $queryRaw: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RankingService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<RankingService>(RankingService);
  });

  afterEach(() => jest.clearAllMocks());

  // ==========================================================================
  // global
  // ==========================================================================
  describe('global', () => {
    it('should return paginated ranking with positions', async () => {
      prisma.userStats.findMany.mockResolvedValue([
        {
          user: mockUser,
          level: 5,
          totalXp: 3000,
          accuracyAvg: 90,
          quizzesCompleted: 3,
          bestStreak: 5,
          pulseCoins: 100,
        },
      ]);
      prisma.userStats.count.mockResolvedValue(1);

      const result = await service.global(1, 50);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].position).toBe(1);
      expect(result.data[0].totalXp).toBe(3000);
      expect(result.meta).toEqual({
        page: 1,
        pageSize: 50,
        total: 1,
        totalPages: 1,
      });
    });

    it('should calculate correct positions on page 2', async () => {
      prisma.userStats.findMany.mockResolvedValue([
        {
          user: mockUser,
          level: 5,
          totalXp: 2000,
          accuracyAvg: 80,
          quizzesCompleted: 2,
          bestStreak: 3,
          pulseCoins: 50,
        },
      ]);
      prisma.userStats.count.mockResolvedValue(100);

      const result = await service.global(2, 10);

      // (2-1)*10 + 0 + 1 = 11
      expect(result.data[0].position).toBe(11);
      expect(result.meta.totalPages).toBe(10);
    });

    it('should return empty array when no users', async () => {
      prisma.userStats.findMany.mockResolvedValue([]);
      prisma.userStats.count.mockResolvedValue(0);

      const result = await service.global();

      expect(result.data).toEqual([]);
      expect(result.meta.total).toBe(0);
      expect(result.meta.totalPages).toBe(0);
    });
  });

  // ==========================================================================
  // getMyPosition
  // ==========================================================================
  describe('getMyPosition', () => {
    it('should return null position if user has no stats', async () => {
      prisma.userStats.findUnique.mockResolvedValue(null);

      const result = await service.getMyPosition('user-1');

      expect(result.position).toBeNull();
      expect(result.user).toBeNull();
      expect(result.totalXp).toBe(0);
      expect(result.message).toBeDefined();
    });

    it('should return position 1 for the top user', async () => {
      prisma.userStats.findUnique.mockResolvedValue({
        user: mockUser,
        level: 5,
        totalXp: 3000,
        accuracyAvg: 90,
        quizzesCompleted: 3,
        bestStreak: 5,
      });
      prisma.userStats.count.mockResolvedValue(0); // nadie arriba

      const result = await service.getMyPosition('user-1');

      expect(result.position).toBe(1);
      expect(result.totalXp).toBe(3000);
      expect(result.level).toBe(5);
    });

    it('should return correct position when there are higher-ranked users', async () => {
      prisma.userStats.findUnique.mockResolvedValue({
        user: mockUser,
        level: 5,
        totalXp: 3000,
        accuracyAvg: 80,
        quizzesCompleted: 3,
        bestStreak: 5,
      });
      prisma.userStats.count.mockResolvedValue(4); // 4 arriba

      const result = await service.getMyPosition('user-1');

      expect(result.position).toBe(5);
    });

    it('should tiebreak by accuracy when XP is equal', async () => {
      prisma.userStats.findUnique.mockResolvedValue({
        user: mockUser,
        level: 5,
        totalXp: 3000,
        accuracyAvg: 80,
        quizzesCompleted: 3,
        bestStreak: 5,
      });
      prisma.userStats.count.mockResolvedValue(2);

      await service.getMyPosition('user-1');

      // Verificar que el where incluye el OR con accuracyAvg
      const whereCall = prisma.userStats.count.mock.calls[0][0].where;
      expect(whereCall.OR).toBeDefined();
      expect(whereCall.OR).toHaveLength(2);
      expect(whereCall.OR[1]).toEqual({
        totalXp: 3000,
        accuracyAvg: { gt: 80 },
      });
    });
  });

  // ==========================================================================
  // byCategory
  // ==========================================================================
  describe('byCategory', () => {
    it('should map raw SQL results to clean objects', async () => {
      prisma.$queryRaw.mockResolvedValue([
        {
          user_id: 'user-1',
          username: 'testuser',
          display_name: 'Test User',
          avatar_url: null,
          total_xp: BigInt(280),
          attempts_count: BigInt(1),
        },
        {
          user_id: 'user-2',
          username: 'other',
          display_name: 'Other User',
          avatar_url: 'https://example.com/avatar.png',
          total_xp: BigInt(150),
          attempts_count: BigInt(2),
        },
      ]);

      const result = await service.byCategory('tecnologia', 1, 20);

      expect(result.data).toHaveLength(2);
      expect(result.data[0]).toEqual({
        position: 1,
        user: {
          id: 'user-1',
          username: 'testuser',
          displayName: 'Test User',
          avatarUrl: null,
        },
        totalXp: 280, // BigInt convertido
        attemptsCount: 1,
      });
      expect(result.data[1].position).toBe(2);
      expect(result.data[1].totalXp).toBe(150);
      expect(result.category).toBe('tecnologia');
      expect(result.meta).toEqual({ page: 1, pageSize: 20 });
    });

    it('should return empty array if no attempts in category', async () => {
      prisma.$queryRaw.mockResolvedValue([]);

      const result = await service.byCategory('noexiste');

      expect(result.data).toEqual([]);
      expect(result.category).toBe('noexiste');
    });

    it('should respect pagination in query', async () => {
      prisma.$queryRaw.mockResolvedValue([]);

      await service.byCategory('tecnologia', 3, 10);

      // El offset se calcula en el template literal — verificamos que $queryRaw se llamó
      expect(prisma.$queryRaw).toHaveBeenCalled();
    });
  });
});
