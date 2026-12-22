import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { QuizzesService } from './quizzes.service';
import { PrismaService } from '../prisma/prisma.service';

describe('QuizzesService', () => {
  let service: QuizzesService;
  let prisma: any;

  const mockCategory = {
    id: 'cat-1',
    slug: 'tecnologia',
    name: 'Tecnología & Dev',
    icon: 'terminal',
    color: 'secondary',
  };

  const mockQuiz = {
    id: 'quiz-1',
    code: 'JS-2024-MOD',
    slug: 'es-modern-js',
    title: 'JavaScript Moderno',
    description: 'Test description',
    imageUrl: null,
    difficulty: 'INTERMEDIO',
    mode: 'STANDARD',
    questionCount: 2,
    estimatedMinutes: 10,
    xpReward: 300,
    status: 'PUBLISHED',
    isFeatured: false,
    playCount: 0,
    avgRating: 0,
    ratingCount: 0,
    publishedAt: new Date(),
    createdAt: new Date(),
    category: mockCategory,
    tags: [{ tag: { id: 'tag-1', name: 'javascript' } }],
  };

  beforeEach(async () => {
    prisma = {
      quiz: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      category: { findUnique: jest.fn() },
      tag: { upsert: jest.fn() },
      quizTag: { create: jest.fn(), deleteMany: jest.fn() },
      quizQuestion: {
        findUnique: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        aggregate: jest.fn(),
      },
      question: { findUnique: jest.fn() },
      $transaction: jest.fn((ops) => {
        if (typeof ops === 'function') return ops(prisma);
        return Promise.all(ops);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizzesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<QuizzesService>(QuizzesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // findAll
  // ==========================================================================
  describe('findAll', () => {
    it('should return paginated quizzes with default filters (PUBLISHED)', async () => {
      prisma.quiz.findMany.mockResolvedValue([mockQuiz]);
      prisma.quiz.count.mockResolvedValue(1);

      const result = await service.findAll({});

      expect(prisma.quiz.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: 'PUBLISHED' },
          skip: 0,
          take: 20,
        }),
      );
      expect(result.data).toHaveLength(1);
      expect(result.meta).toEqual({
        page: 1,
        pageSize: 20,
        total: 1,
        totalPages: 1,
      });
    });

    it('should filter by categorySlug', async () => {
      prisma.quiz.findMany.mockResolvedValue([]);
      prisma.quiz.count.mockResolvedValue(0);

      await service.findAll({ categorySlug: 'tecnologia' });

      expect(prisma.quiz.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            category: { slug: 'tecnologia' },
          }),
        }),
      );
    });

    it('should filter by difficulty and mode', async () => {
      prisma.quiz.findMany.mockResolvedValue([]);
      prisma.quiz.count.mockResolvedValue(0);

      await service.findAll({ difficulty: 'EXPERTO' as any, mode: 'BLITZ' as any });

      expect(prisma.quiz.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            difficulty: 'EXPERTO',
            mode: 'BLITZ',
          }),
        }),
      );
    });

    it('should search in title, description and code', async () => {
      prisma.quiz.findMany.mockResolvedValue([]);
      prisma.quiz.count.mockResolvedValue(0);

      await service.findAll({ search: 'javascript' });

      const whereCall = prisma.quiz.findMany.mock.calls[0][0].where;
      expect(whereCall.OR).toHaveLength(3);
      expect(whereCall.OR[0].title.contains).toBe('javascript');
    });

    it('should allow filtering by status (admin)', async () => {
      prisma.quiz.findMany.mockResolvedValue([]);
      prisma.quiz.count.mockResolvedValue(0);

      await service.findAll({ status: 'DRAFT' as any });

      expect(prisma.quiz.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'DRAFT' }),
        }),
      );
    });

    it('should paginate correctly', async () => {
      prisma.quiz.findMany.mockResolvedValue([]);
      prisma.quiz.count.mockResolvedValue(50);

      const result = await service.findAll({ page: 3, pageSize: 10 });

      expect(prisma.quiz.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20, take: 10 }),
      );
      expect(result.meta.totalPages).toBe(5);
    });
  });

  // ==========================================================================
  // findBySlug
  // ==========================================================================
  describe('findBySlug', () => {
    it('should return quiz when found', async () => {
      prisma.quiz.findUnique.mockResolvedValue(mockQuiz);

      const result = await service.findBySlug('es-modern-js');

      expect(result).toEqual(mockQuiz);
      expect(prisma.quiz.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { slug: 'es-modern-js' },
        }),
      );
    });

    it('should throw NotFoundException when quiz does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue(null);

      await expect(service.findBySlug('noexiste')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findBySlug('noexiste')).rejects.toThrow(
        'Quiz "noexiste" no encontrado',
      );
    });
  });

  // ==========================================================================
  // create
  // ==========================================================================
  describe('create', () => {
    const createDto = {
      code: 'NEW-001',
      slug: 'new-quiz',
      title: 'New Quiz',
      categoryId: 'cat-1',
      difficulty: 'INTERMEDIO' as any,
      mode: 'STANDARD' as any,
      tags: ['test'],
    };

    it('should create a quiz successfully', async () => {
      prisma.quiz.findFirst.mockResolvedValue(null);
      prisma.category.findUnique.mockResolvedValue(mockCategory);
      prisma.tag.upsert.mockResolvedValue({ id: 'tag-1', name: 'test' });
      prisma.quiz.create.mockResolvedValue(mockQuiz);

      const result = await service.create(createDto as any, 'user-1');

      expect(prisma.quiz.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            code: 'NEW-001',
            slug: 'new-quiz',
            authorId: 'user-1',
          }),
        }),
      );
      expect(result).toEqual(mockQuiz);
    });

    it('should throw ConflictException if slug exists', async () => {
      prisma.quiz.findFirst.mockResolvedValue({
        slug: 'new-quiz',
        code: 'OTHER',
      });

      await expect(
        service.create(createDto as any, 'user-1'),
      ).rejects.toThrow(ConflictException);
      await expect(
        service.create(createDto as any, 'user-1'),
      ).rejects.toThrow('Ya existe un quiz con slug "new-quiz"');
    });

    it('should throw ConflictException if code exists', async () => {
      prisma.quiz.findFirst.mockResolvedValue({
        slug: 'other-slug',
        code: 'NEW-001',
      });

      await expect(
        service.create(createDto as any, 'user-1'),
      ).rejects.toThrow('Ya existe un quiz con code "NEW-001"');
    });

    it('should throw NotFoundException if category does not exist', async () => {
      prisma.quiz.findFirst.mockResolvedValue(null);
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(
        service.create(createDto as any, 'user-1'),
      ).rejects.toThrow('Categoría no encontrada');
    });

    it('should auto-set publishedAt when status is PUBLISHED', async () => {
      prisma.quiz.findFirst.mockResolvedValue(null);
      prisma.category.findUnique.mockResolvedValue(mockCategory);
      prisma.tag.upsert.mockResolvedValue({ id: 'tag-1', name: 'test' });
      prisma.quiz.create.mockResolvedValue(mockQuiz);

      await service.create(
        { ...createDto, status: 'PUBLISHED' } as any,
        'user-1',
      );

      expect(prisma.quiz.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            publishedAt: expect.any(Date),
          }),
        }),
      );
    });
  });

  // ==========================================================================
  // update
  // ==========================================================================
  describe('update', () => {
    it('should update quiz successfully', async () => {
      prisma.quiz.findUnique.mockResolvedValue(mockQuiz);
      prisma.quiz.update.mockResolvedValue({
        ...mockQuiz,
        title: 'New Title',
      });

      const result = await service.update('es-modern-js', {
        title: 'New Title',
      });

      expect(prisma.quiz.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { slug: 'es-modern-js' },
        }),
      );
      expect(result.title).toBe('New Title');
    });

    it('should throw NotFoundException if quiz does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue(null);

      await expect(
        service.update('noexiste', { title: 'X' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should set publishedAt when publishing for the first time', async () => {
      prisma.quiz.findUnique.mockResolvedValue({
        ...mockQuiz,
        publishedAt: null,
      });
      prisma.quiz.update.mockResolvedValue(mockQuiz);

      await service.update('es-modern-js', { status: 'PUBLISHED' } as any);

      expect(prisma.quiz.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            publishedAt: expect.any(Date),
          }),
        }),
      );
    });
  });

  // ==========================================================================
  // publish / unpublish / remove
  // ==========================================================================
  describe('publish', () => {
    it('should delegate to update with PUBLISHED status', async () => {
      prisma.quiz.findUnique.mockResolvedValue(mockQuiz);
      prisma.quiz.update.mockResolvedValue(mockQuiz);

      await service.publish('es-modern-js');

      expect(prisma.quiz.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'PUBLISHED' }),
        }),
      );
    });
  });

  describe('unpublish', () => {
    it('should delegate to update with DRAFT status', async () => {
      prisma.quiz.findUnique.mockResolvedValue(mockQuiz);
      prisma.quiz.update.mockResolvedValue(mockQuiz);

      await service.unpublish('es-modern-js');

      expect(prisma.quiz.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: 'DRAFT' }),
        }),
      );
    });
  });

  describe('remove', () => {
    it('should soft-delete (ARCHIVED) quiz', async () => {
      prisma.quiz.findUnique.mockResolvedValue(mockQuiz);
      prisma.quiz.update.mockResolvedValue({});

      const result = await service.remove('es-modern-js');

      expect(prisma.quiz.update).toHaveBeenCalledWith({
        where: { slug: 'es-modern-js' },
        data: { status: 'ARCHIVED' },
      });
      expect(result.success).toBe(true);
    });

    it('should throw NotFoundException if quiz does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue(null);

      await expect(service.remove('noexiste')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ==========================================================================
  // getQuestionsForPlay
  // ==========================================================================
  describe('getQuestionsForPlay', () => {
    const mockQuizWithQuestions = {
      id: 'quiz-1',
      code: 'JS-2024-MOD',
      slug: 'es-modern-js',
      title: 'JavaScript',
      lives: 3,
      secondsPerQuestion: 30,
      xpReward: 300,
      coinReward: 50,
      requiredAccuracy: 80,
      questions: [
        {
          order: 0,
          points: 1,
          question: {
            id: 'q1',
            code: 'JS-Q-001',
            type: 'MCQ_4',
            prompt: 'Test?',
            codeBlockLanguage: null,
            codeBlockContent: null,
            difficulty: 'INTERMEDIO',
            options: [
              { id: 'opt-a', label: 'A', text: 'Option A' },
              { id: 'opt-b', label: 'B', text: 'Option B' },
            ],
          },
        },
      ],
    };

    it('should return questions without isCorrect field', async () => {
      prisma.quiz.findUnique.mockResolvedValue(mockQuizWithQuestions);

      const result = await service.getQuestionsForPlay('es-modern-js');

      // Verifica que NO se pida isCorrect en el select
      const selectCall = prisma.quiz.findUnique.mock.calls[0][0];
      const optionsSelect =
        selectCall.select.questions.select.question.select.options.select;
      expect(optionsSelect).not.toHaveProperty('isCorrect');
      expect(optionsSelect).toEqual({ id: true, label: true, text: true });

      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].options).toHaveLength(2);
      expect(result.questions[0].options[0]).not.toHaveProperty('isCorrect');
    });

    it('should throw NotFoundException if quiz does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue(null);

      await expect(
        service.getQuestionsForPlay('noexiste'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if quiz has no questions', async () => {
      prisma.quiz.findUnique.mockResolvedValue({
        ...mockQuizWithQuestions,
        questions: [],
      });

      await expect(
        service.getQuestionsForPlay('es-modern-js'),
      ).rejects.toThrow('no tiene preguntas disponibles');
    });
  });

  // ==========================================================================
  // getQuestionsForAdmin
  // ==========================================================================
  describe('getQuestionsForAdmin', () => {
    it('should return quiz with questions including isCorrect', async () => {
      prisma.quiz.findUnique.mockResolvedValue({
        ...mockQuiz,
        questions: [],
      });

      const result = await service.getQuestionsForAdmin('es-modern-js');

      // Verifica que SÍ pida isCorrect
      const selectCall = prisma.quiz.findUnique.mock.calls[0][0];
      const optionsSelect =
        selectCall.select.questions.select.question.select.options.select;
      expect(optionsSelect).toHaveProperty('isCorrect', true);

      expect(result.slug).toBe('es-modern-js');
    });

    it('should throw NotFoundException if quiz does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue(null);

      await expect(
        service.getQuestionsForAdmin('noexiste'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ==========================================================================
  // linkQuestion
  // ==========================================================================
  describe('linkQuestion', () => {
    it('should link a question and increment questionCount', async () => {
      prisma.quiz.findUnique.mockResolvedValue({
        id: 'quiz-1',
        slug: 'es-modern-js',
      });
      prisma.question.findUnique.mockResolvedValue({ id: 'q-new' });
      prisma.quizQuestion.findUnique.mockResolvedValue(null);
      prisma.quizQuestion.aggregate.mockResolvedValue({
        _max: { order: 2 },
      });
      prisma.quizQuestion.create.mockResolvedValue({});
      prisma.quiz.update.mockResolvedValue({});

      const result = await service.linkQuestion('es-modern-js', 'q-new');

      expect(prisma.quizQuestion.create).toHaveBeenCalledWith({
        data: { quizId: 'quiz-1', questionId: 'q-new', order: 3 },
      });
      expect(prisma.quiz.update).toHaveBeenCalledWith({
        where: { id: 'quiz-1' },
        data: { questionCount: { increment: 1 } },
      });
      expect(result.success).toBe(true);
      expect(result.order).toBe(3);
    });

    it('should start at order 0 if quiz has no questions', async () => {
      prisma.quiz.findUnique.mockResolvedValue({ id: 'quiz-1' });
      prisma.question.findUnique.mockResolvedValue({ id: 'q-new' });
      prisma.quizQuestion.findUnique.mockResolvedValue(null);
      prisma.quizQuestion.aggregate.mockResolvedValue({
        _max: { order: null },
      });
      prisma.quizQuestion.create.mockResolvedValue({});
      prisma.quiz.update.mockResolvedValue({});

      const result = await service.linkQuestion('es-modern-js', 'q-new');

      expect(prisma.quizQuestion.create).toHaveBeenCalledWith({
        data: { quizId: 'quiz-1', questionId: 'q-new', order: 0 },
      });
      expect(result.order).toBe(0);
    });

    it('should throw NotFoundException if quiz does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue(null);

      await expect(
        service.linkQuestion('noexiste', 'q-new'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if question does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue({ id: 'quiz-1' });
      prisma.question.findUnique.mockResolvedValue(null);

      await expect(
        service.linkQuestion('es-modern-js', 'no-question'),
      ).rejects.toThrow('Pregunta no encontrada');
    });

    it('should throw ConflictException if question is already linked', async () => {
      prisma.quiz.findUnique.mockResolvedValue({ id: 'quiz-1' });
      prisma.question.findUnique.mockResolvedValue({ id: 'q-existing' });
      prisma.quizQuestion.findUnique.mockResolvedValue({
        quizId: 'quiz-1',
        questionId: 'q-existing',
      });

      await expect(
        service.linkQuestion('es-modern-js', 'q-existing'),
      ).rejects.toThrow('La pregunta ya está vinculada a este quiz');
    });
  });

  // ==========================================================================
  // unlinkQuestion
  // ==========================================================================
  describe('unlinkQuestion', () => {
    it('should unlink question and decrement questionCount', async () => {
      prisma.quiz.findUnique.mockResolvedValue({ id: 'quiz-1' });
      prisma.quizQuestion.findUnique.mockResolvedValue({
        quizId: 'quiz-1',
        questionId: 'q-existing',
      });
      prisma.quizQuestion.delete.mockResolvedValue({});
      prisma.quiz.update.mockResolvedValue({});
      // Para el compact, findMany devuelve las restantes
      prisma.quizQuestion.findMany.mockResolvedValue([
        { questionId: 'q-other-1' },
        { questionId: 'q-other-2' },
      ]);
      prisma.quizQuestion.update.mockResolvedValue({});

      const result = await service.unlinkQuestion('es-modern-js', 'q-existing');

      expect(prisma.quizQuestion.delete).toHaveBeenCalled();
      expect(prisma.quiz.update).toHaveBeenCalledWith({
        where: { id: 'quiz-1' },
        data: { questionCount: { decrement: 1 } },
      });
      expect(result.success).toBe(true);
    });

    it('should throw NotFoundException if quiz does not exist', async () => {
      prisma.quiz.findUnique.mockResolvedValue(null);

      await expect(
        service.unlinkQuestion('noexiste', 'q-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if question is not linked', async () => {
      prisma.quiz.findUnique.mockResolvedValue({ id: 'quiz-1' });
      prisma.quizQuestion.findUnique.mockResolvedValue(null);

      await expect(
        service.unlinkQuestion('es-modern-js', 'not-linked'),
      ).rejects.toThrow('La pregunta no está vinculada a este quiz');
    });
  });
});
