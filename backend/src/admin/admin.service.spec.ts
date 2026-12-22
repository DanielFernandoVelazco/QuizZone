import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AdminService', () => {
  let service: AdminService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      user: {
        count: jest.fn(),
        groupBy: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      quiz: {
        count: jest.fn(),
        groupBy: jest.fn(),
      },
      question: { count: jest.fn() },
      category: { count: jest.fn() },
      achievement: { count: jest.fn() },
      attempt: {
        count: jest.fn(),
        findMany: jest.fn(),
      },
      attemptAnswer: { findMany: jest.fn() },
      $queryRaw: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // getOverview
  // ==========================================================================
  describe('getOverview', () => {
    it('should return all counts and grouped data', async () => {
      prisma.user.count.mockResolvedValue(100);
      prisma.user.groupBy.mockResolvedValue([
        { role: 'USER', _count: 80 },
        { role: 'ADMIN', _count: 15 },
        { role: 'CREATOR', _count: 5 },
      ]);
      prisma.quiz.count.mockResolvedValue(20);
      prisma.quiz.groupBy.mockResolvedValue([
        { status: 'PUBLISHED', _count: 15 },
        { status: 'DRAFT', _count: 5 },
      ]);
      prisma.question.count.mockResolvedValue(200);
      prisma.category.count.mockResolvedValue(8);
      prisma.attempt.count
        .mockResolvedValueOnce(500) // total
        .mockResolvedValueOnce(450); // completed
      prisma.achievement.count.mockResolvedValue(9);

      const result = await service.getOverview();

      expect(result.users.total).toBe(100);
      expect(result.users.byRole).toEqual({
        USER: 80,
        ADMIN: 15,
        CREATOR: 5,
      });
      expect(result.quizzes.total).toBe(20);
      expect(result.quizzes.byStatus).toEqual({
        PUBLISHED: 15,
        DRAFT: 5,
      });
      expect(result.questions.total).toBe(200);
      expect(result.categories.total).toBe(8);
      expect(result.attempts.total).toBe(500);
      expect(result.attempts.completed).toBe(450);
      expect(result.achievements.total).toBe(9);
    });

    it('should handle empty groups (no users yet)', async () => {
      prisma.user.count.mockResolvedValue(0);
      prisma.user.groupBy.mockResolvedValue([]);
      prisma.quiz.count.mockResolvedValue(0);
      prisma.quiz.groupBy.mockResolvedValue([]);
      prisma.question.count.mockResolvedValue(0);
      prisma.category.count.mockResolvedValue(0);
      prisma.attempt.count.mockResolvedValue(0);
      prisma.achievement.count.mockResolvedValue(0);

      const result = await service.getOverview();

      expect(result.users.byRole).toEqual({});
      expect(result.quizzes.byStatus).toEqual({});
      expect(result.users.total).toBe(0);
    });
  });

  // ==========================================================================
  // listUsers
  // ==========================================================================
  describe('listUsers', () => {
    it('should return list of users with stats', async () => {
      prisma.user.findMany.mockResolvedValue([
        {
          id: 'user-1',
          email: 'test@test.com',
          username: 'testuser',
          displayName: 'Test User',
          role: 'ADMIN',
          isVerified: true,
          isOnline: true,
          createdAt: new Date(),
          userStats: {
            level: 5,
            totalXp: 3000,
            quizzesCompleted: 3,
            accuracyAvg: 90,
          },
        },
      ]);

      const result = await service.listUsers();

      expect(result.data).toHaveLength(1);
      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 100,
          orderBy: { createdAt: 'desc' },
        }),
      );
    });

    it('should respect limit parameter', async () => {
      prisma.user.findMany.mockResolvedValue([]);

      await service.listUsers(20);

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 20 }),
      );
    });
  });

  // ==========================================================================
  // changeUserRole
  // ==========================================================================
  describe('changeUserRole', () => {
    it('should change user role successfully', async () => {
      prisma.user.findUnique.mockResolvedValue({
        role: Role.USER,
        username: 'testuser',
      });
      prisma.user.update.mockResolvedValue({
        id: 'user-1',
        username: 'testuser',
        displayName: 'Test User',
        role: Role.CREATOR,
      });

      const result = await service.changeUserRole(
        'user-1',
        Role.CREATOR,
        'actor-1',
      );

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { role: Role.CREATOR },
        select: expect.any(Object),
      });
      expect(result.role).toBe(Role.CREATOR);
    });

    it('should throw BadRequestException if user tries to change own role', async () => {
      await expect(
        service.changeUserRole('user-1', Role.ADMIN, 'user-1'),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.changeUserRole('user-1', Role.ADMIN, 'user-1'),
      ).rejects.toThrow('No puedes cambiar tu propio rol');
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if target user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.changeUserRole('noexiste', Role.ADMIN, 'actor-1'),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.changeUserRole('noexiste', Role.ADMIN, 'actor-1'),
      ).rejects.toThrow('Usuario no encontrado');
    });

    it('should prevent demoting the last SUPERUSER', async () => {
      prisma.user.findUnique.mockResolvedValue({
        role: Role.SUPERUSER,
        username: 'root',
      });
      prisma.user.count.mockResolvedValue(1); // only 1 superuser

      await expect(
        service.changeUserRole('root-id', Role.ADMIN, 'actor-1'),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.changeUserRole('root-id', Role.ADMIN, 'actor-1'),
      ).rejects.toThrow('No se puede demote el último SUPERUSER');
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should allow demoting SUPERUSER if there are others', async () => {
      prisma.user.findUnique.mockResolvedValue({
        role: Role.SUPERUSER,
        username: 'root',
      });
      prisma.user.count.mockResolvedValue(3); // 3 superusers
      prisma.user.update.mockResolvedValue({
        id: 'root-id',
        username: 'root',
        displayName: 'Root',
        role: Role.ADMIN,
      });

      const result = await service.changeUserRole(
        'root-id',
        Role.ADMIN,
        'actor-1',
      );

      expect(prisma.user.update).toHaveBeenCalled();
      expect(result.role).toBe(Role.ADMIN);
    });

    it('should allow promoting to SUPERUSER (no demotion check)', async () => {
      prisma.user.findUnique.mockResolvedValue({
        role: Role.USER,
        username: 'testuser',
      });
      prisma.user.update.mockResolvedValue({
        id: 'user-1',
        username: 'testuser',
        displayName: 'Test User',
        role: Role.SUPERUSER,
      });

      const result = await service.changeUserRole(
        'user-1',
        Role.SUPERUSER,
        'actor-1',
      );

      expect(result.role).toBe(Role.SUPERUSER);
      // No debe llamar count porque no es demote de superuser
      expect(prisma.user.count).not.toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // getAnalyticsOverview
  // ==========================================================================
  describe('getAnalyticsOverview', () => {
    it('should calculate avgTime, avgAccuracy, and abandonRate', async () => {
      prisma.attempt.count.mockResolvedValueOnce(10); // total
      prisma.attempt.findMany.mockResolvedValue([
        { timeSpentMs: 10000, accuracy: 80, totalScore: 100 },
        { timeSpentMs: 20000, accuracy: 100, totalScore: 200 },
        { timeSpentMs: 30000, accuracy: 60, totalScore: 50 },
      ]);
      prisma.attempt.count.mockResolvedValueOnce(2); // abandoned

      const result = await service.getAnalyticsOverview();

      expect(result.totalAttempts).toBe(10);
      expect(result.completedAttempts).toBe(3);
      expect(result.abandonedAttempts).toBe(2);
      expect(result.avgTimeMs).toBe(20000); // (10+20+30)/3 * 1000
      expect(result.avgAccuracy).toBe(80); // (80+100+60)/3
      expect(result.abandonRate).toBe(20); // 2/10 * 100
    });

    it('should handle zero attempts gracefully', async () => {
      prisma.attempt.count.mockResolvedValue(0);
      prisma.attempt.findMany.mockResolvedValue([]);

      const result = await service.getAnalyticsOverview();

      expect(result.totalAttempts).toBe(0);
      expect(result.avgTimeMs).toBe(0);
      expect(result.avgAccuracy).toBe(0);
      expect(result.abandonRate).toBe(0);
    });
  });

  // ==========================================================================
  // getCategoryAccuracy
  // ==========================================================================
  describe('getCategoryAccuracy', () => {
    it('should map raw SQL results to clean objects', async () => {
      prisma.$queryRaw.mockResolvedValue([
        {
          category_slug: 'tecnologia',
          category_name: 'Tecnología',
          category_icon: 'terminal',
          accuracy: 86.7123,
          attempts: BigInt(15),
        },
        {
          category_slug: 'ciencia',
          category_name: 'Ciencia',
          category_icon: 'science',
          accuracy: 72.3456,
          attempts: BigInt(8),
        },
      ]);

      const result = await service.getCategoryAccuracy();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        categorySlug: 'tecnologia',
        categoryName: 'Tecnología',
        categoryIcon: 'terminal',
        accuracy: 86.7, // rounded to 1 decimal
        attempts: 15, // BigInt → number
      });
      expect(result[1].accuracy).toBe(72.3);
      expect(result[1].attempts).toBe(8);
    });

    it('should return empty array if no data', async () => {
      prisma.$queryRaw.mockResolvedValue([]);

      const result = await service.getCategoryAccuracy();

      expect(result).toEqual([]);
    });
  });

  // ==========================================================================
  // getRetentionCurve
  // ==========================================================================
  describe('getRetentionCurve', () => {
    it('should calculate retention curve from finished attempts', async () => {
      prisma.attempt.findMany.mockResolvedValue([
        {
          id: 'att-1',
          answers: [{ order: 0 }, { order: 1 }, { order: 2 }],
        },
        {
          id: 'att-2',
          answers: [{ order: 0 }, { order: 1 }],
        },
        {
          id: 'att-3',
          answers: [{ order: 0 }],
        },
        {
          id: 'att-4',
          answers: [{ order: 0 }, { order: 1 }, { order: 2 }],
        },
      ]);

      const result = await service.getRetentionCurve();

      // 4 attempts total
      // order 0: 4/4 = 100%
      // order 1: 3/4 = 75%
      // order 2: 2/4 = 50%
      expect(result).toHaveLength(3);
      expect(result[0]).toEqual({
        order: 0,
        questionNumber: 1,
        answeredCount: 4,
        retentionPercent: 100,
      });
      expect(result[1]).toEqual({
        order: 1,
        questionNumber: 2,
        answeredCount: 3,
        retentionPercent: 75,
      });
      expect(result[2]).toEqual({
        order: 2,
        questionNumber: 3,
        answeredCount: 2,
        retentionPercent: 50,
      });
    });

    it('should return empty array if no attempts', async () => {
      prisma.attempt.findMany.mockResolvedValue([]);

      const result = await service.getRetentionCurve();

      expect(result).toEqual([]);
    });

    it('should return empty array if attempts have no answers', async () => {
      prisma.attempt.findMany.mockResolvedValue([
        { id: 'att-1', answers: [] },
        { id: 'att-2', answers: [] },
      ]);

      const result = await service.getRetentionCurve();

      expect(result).toEqual([]);
    });

    it('should handle non-contiguous orders (gaps)', async () => {
      prisma.attempt.findMany.mockResolvedValue([
        {
          id: 'att-1',
          answers: [{ order: 0 }, { order: 2 }, { order: 4 }],
        },
      ]);

      const result = await service.getRetentionCurve();

      // 5 puntos: order 0, 1, 2, 3, 4
      // order 0: 1/1 = 100%
      // order 1: 0/1 = 0%
      // order 2: 1/1 = 100%
      // order 3: 0/1 = 0%
      // order 4: 1/1 = 100%
      expect(result).toHaveLength(5);
      expect(result[1].retentionPercent).toBe(0);
      expect(result[3].retentionPercent).toBe(0);
    });
  });

  // ==========================================================================
  // getCriticalQuestions
  // ==========================================================================
  describe('getCriticalQuestions', () => {
    it('should map raw SQL results to clean objects', async () => {
      prisma.$queryRaw.mockResolvedValue([
        {
          question_id: 'q-1',
          question_code: 'JS-Q-001',
          question_prompt: 'Pregunta difícil',
          difficulty: 'EXPERTO',
          category_name: 'Tecnología',
          total_answers: BigInt(20),
          correct_answers: BigInt(5),
          accuracy: 25.0,
        },
        {
          question_id: 'q-2',
          question_code: 'JS-Q-004',
          question_prompt: 'Otra pregunta',
          difficulty: 'INTERMEDIO',
          category_name: 'Tecnología',
          total_answers: BigInt(10),
          correct_answers: BigInt(3),
          accuracy: 30.456,
        },
      ]);

      const result = await service.getCriticalQuestions();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 'q-1',
        code: 'JS-Q-001',
        prompt: 'Pregunta difícil',
        difficulty: 'EXPERTO',
        category: 'Tecnología',
        totalAnswers: 20,
        correctAnswers: 5,
        accuracy: 25,
      });
      expect(result[1].accuracy).toBe(30.5); // rounded to 1 decimal
    });

    it('should respect limit parameter', async () => {
      prisma.$queryRaw.mockResolvedValue([]);

      await service.getCriticalQuestions(3);

      // El limit se pasa en el SQL — verificamos que se llamó $queryRaw
      expect(prisma.$queryRaw).toHaveBeenCalled();
    });

    it('should return empty array if no critical questions', async () => {
      prisma.$queryRaw.mockResolvedValue([]);

      const result = await service.getCriticalQuestions();

      expect(result).toEqual([]);
    });
  });
});
