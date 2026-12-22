import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: any;

  const mockPrivateUser = {
    id: 'user-1',
    email: 'test@test.com',
    username: 'testuser',
    displayName: 'Test User',
    bio: 'Bio test',
    avatarUrl: null,
    role: 'USER',
    isVerified: false,
    isOnline: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPublicUser = {
    id: 'user-1',
    username: 'testuser',
    displayName: 'Test User',
    bio: 'Bio test',
    avatarUrl: null,
    role: 'USER',
    isVerified: false,
    isOnline: true,
    createdAt: new Date(),
  };

  const mockSession = {
    id: 'sess-1',
    device: 'MacBook',
    browser: 'Chrome',
    location: 'Santiago',
    ip: '127.0.0.1',
    isCurrent: true,
    lastActive: new Date(),
    createdAt: new Date(),
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
      deviceSession: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        delete: jest.fn(),
      },
      attempt: { findMany: jest.fn() },
      userAchievement: { findMany: jest.fn() },
      userStats: { count: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // getMe
  // ==========================================================================
  describe('getMe', () => {
    it('should return private user profile', async () => {
      prisma.user.findUnique.mockResolvedValue(mockPrivateUser);

      const result = await service.getMe('user-1');

      expect(result).toEqual(mockPrivateUser);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        select: expect.any(Object),
      });
    });

    it('should throw NotFoundException if user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getMe('noexiste')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.getMe('noexiste')).rejects.toThrow(
        'Usuario no encontrado',
      );
    });
  });

  // ==========================================================================
  // updateMe
  // ==========================================================================
  describe('updateMe', () => {
    it('should update displayName and bio', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
      prisma.user.update.mockResolvedValue({
        ...mockPrivateUser,
        displayName: 'New Name',
        bio: 'New bio',
      });

      const result = await service.updateMe('user-1', {
        displayName: 'New Name',
        bio: 'New bio',
      });

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: expect.objectContaining({
            displayName: 'New Name',
            bio: 'New bio',
          }),
        }),
      );
      expect(result.displayName).toBe('New Name');
    });

    it('should only update provided fields (spread)', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
      prisma.user.update.mockResolvedValue(mockPrivateUser);

      await service.updateMe('user-1', { displayName: 'New' });

      const updateData = prisma.user.update.mock.calls[0][0].data;
      expect(updateData.displayName).toBe('New');
      expect(updateData.bio).toBeUndefined();
      expect(updateData.avatarUrl).toBeUndefined();
    });

    it('should throw NotFoundException if user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.updateMe('noexiste', { displayName: 'X' }),
      ).rejects.toThrow(NotFoundException);
      expect(prisma.user.update).not.toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // getPublicProfile
  // ==========================================================================
  describe('getPublicProfile', () => {
    it('should return public profile without email', async () => {
      prisma.user.findUnique.mockResolvedValue(mockPublicUser);

      const result = await service.getPublicProfile('testuser');

      expect(result).toEqual(mockPublicUser);
      expect(result).not.toHaveProperty('email');
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { username: 'testuser' },
        select: expect.any(Object),
      });
    });

    it('should throw NotFoundException if username does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getPublicProfile('noexiste')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.getPublicProfile('noexiste')).rejects.toThrow(
        'Usuario @noexiste no encontrado',
      );
    });
  });

  // ==========================================================================
  // getSessions
  // ==========================================================================
  describe('getSessions', () => {
    it('should return list of user device sessions', async () => {
      prisma.deviceSession.findMany.mockResolvedValue([mockSession]);

      const result = await service.getSessions('user-1');

      expect(result).toHaveLength(1);
      expect(result[0].device).toBe('MacBook');
      expect(prisma.deviceSession.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-1' },
          orderBy: { lastActive: 'desc' },
        }),
      );
    });

    it('should return empty array if no sessions', async () => {
      prisma.deviceSession.findMany.mockResolvedValue([]);

      const result = await service.getSessions('user-1');

      expect(result).toEqual([]);
    });
  });

  // ==========================================================================
  // deleteSession
  // ==========================================================================
  describe('deleteSession', () => {
    it('should delete session if it belongs to the user', async () => {
      prisma.deviceSession.findFirst.mockResolvedValue(mockSession);
      prisma.deviceSession.delete.mockResolvedValue({});

      const result = await service.deleteSession('user-1', 'sess-1');

      expect(prisma.deviceSession.findFirst).toHaveBeenCalledWith({
        where: { id: 'sess-1', userId: 'user-1' },
      });
      expect(prisma.deviceSession.delete).toHaveBeenCalledWith({
        where: { id: 'sess-1' },
      });
      expect(result).toEqual({ success: true });
    });

    it('should throw NotFoundException if session not found or not owned', async () => {
      prisma.deviceSession.findFirst.mockResolvedValue(null);

      await expect(
        service.deleteSession('user-1', 'sess-other'),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.deleteSession('user-1', 'sess-other'),
      ).rejects.toThrow('Sesión no encontrada');
      expect(prisma.deviceSession.delete).not.toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // listAllForAdmin
  // ==========================================================================
  describe('listAllForAdmin', () => {
    it('should return list of all users with admin fields', async () => {
      prisma.user.findMany.mockResolvedValue([
        {
          id: 'user-1',
          email: 'test@test.com',
          username: 'testuser',
          displayName: 'Test User',
          role: 'USER',
          isVerified: false,
          isOnline: true,
          createdAt: new Date(),
        },
      ]);

      const result = await service.listAllForAdmin();

      expect(result).toHaveLength(1);
      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 50,
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should respect limit parameter', async () => {
      prisma.user.findMany.mockResolvedValue([]);

      await service.listAllForAdmin(10);

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 10 }),
      );
    });
  });

  // ==========================================================================
  // getPublicStats
  // ==========================================================================
  describe('getPublicStats', () => {
    const mockUserWithStats = {
      ...mockPublicUser,
      userStats: {
        level: 5,
        totalXp: 3380,
        currentLevelXp: 380,
        xpToNextLevel: 5000,
        quizzesCompleted: 2,
        accuracyAvg: 90,
        bestStreak: 5,
        pulseCoins: 125,
        achievementPoints: 675,
        streakDays: 3,
      },
    };

    const mockMatches = [
      {
        id: 'att-1',
        status: 'COMPLETED',
        accuracy: 80,
        rank: 'A',
        xpEarned: 280,
        isVictory: true,
        finishedAt: new Date(),
        quiz: {
          slug: 'es-modern-js',
          title: 'JavaScript',
          category: { slug: 'tecnologia', name: 'Tecnología' },
        },
      },
    ];

    const mockAchievements = [
      {
        unlockedAt: new Date(),
        achievement: {
          code: 'FIRST_QUIZ',
          name: 'Primer Paso',
          description: 'Completa tu primer quiz',
          rarity: 'COMMON',
          icon: 'play_circle',
          ap: 25,
        },
      },
    ];

    it('should return full public stats with position', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUserWithStats);
      prisma.attempt.findMany.mockResolvedValue(mockMatches);
      prisma.userAchievement.findMany.mockResolvedValue(mockAchievements);
      prisma.userStats.count.mockResolvedValue(0); // será position 1

      const result = await service.getPublicStats('testuser');

      expect(result.user.username).toBe('testuser');
      expect(result.user).not.toHaveProperty('userStats'); // separado
      expect(result.stats).toBeDefined();
      expect(result.stats?.level).toBe(5);
      expect(result.stats?.rankTitle).toBe('Aventurero'); // nivel 5
      expect(result.position).toBe(1); // 0 higher + 1
      expect(result.recentMatches).toHaveLength(1);
      expect(result.topAchievements).toHaveLength(1);
    });

    it('should calculate correct position when there are higher-ranked users', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUserWithStats);
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.count.mockResolvedValue(9); // 9 higher → position 10

      const result = await service.getPublicStats('testuser');

      expect(result.position).toBe(10);
    });

    it('should compute rankTitle based on level', async () => {
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.userAchievement.findMany.mockResolvedValue([]);
      prisma.userStats.count.mockResolvedValue(0);

      // Level 1 → Novato
      prisma.user.findUnique.mockResolvedValue({
        ...mockPublicUser,
        userStats: { ...mockUserWithStats.userStats, level: 1 },
      });
      let result = await service.getPublicStats('testuser');
      expect(result.stats?.rankTitle).toBe('Novato');

      // Level 10 → Veterano
      prisma.user.findUnique.mockResolvedValue({
        ...mockPublicUser,
        userStats: { ...mockUserWithStats.userStats, level: 10 },
      });
      result = await service.getPublicStats('testuser');
      expect(result.stats?.rankTitle).toBe('Veterano');

      // Level 20 → Maestro
      prisma.user.findUnique.mockResolvedValue({
        ...mockPublicUser,
        userStats: { ...mockUserWithStats.userStats, level: 20 },
      });
      result = await service.getPublicStats('testuser');
      expect(result.stats?.rankTitle).toBe('Maestro');

      // Level 30 → Leyenda
      prisma.user.findUnique.mockResolvedValue({
        ...mockPublicUser,
        userStats: { ...mockUserWithStats.userStats, level: 30 },
      });
      result = await service.getPublicStats('testuser');
      expect(result.stats?.rankTitle).toBe('Leyenda');

      // Level 50 → Gran Maestro Cósmico
      prisma.user.findUnique.mockResolvedValue({
        ...mockPublicUser,
        userStats: { ...mockUserWithStats.userStats, level: 50 },
      });
      result = await service.getPublicStats('testuser');
      expect(result.stats?.rankTitle).toBe('Gran Maestro Cósmico');
    });

    it('should return null stats if user has no userStats yet', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockPublicUser,
        userStats: null,
      });
      prisma.attempt.findMany.mockResolvedValue([]);
      prisma.userAchievement.findMany.mockResolvedValue([]);

      const result = await service.getPublicStats('testuser');

      expect(result.stats).toBeNull();
      expect(result.position).toBeNull();
      // No debe llamar count si no hay stats
      expect(prisma.userStats.count).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if username does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.getPublicStats('noexiste'),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.getPublicStats('noexiste'),
      ).rejects.toThrow('Usuario @noexiste no encontrado');
      expect(prisma.attempt.findMany).not.toHaveBeenCalled();
    });
  });
});
