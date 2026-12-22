import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { QuestionsService } from './questions.service';
import { PrismaService } from '../prisma/prisma.service';

describe('QuestionsService', () => {
  let service: QuestionsService;
  let prisma: any;

  const mockQuestion = {
    id: 'q-1',
    code: 'JS-Q-001',
    type: 'MCQ_4',
    prompt: '¿Cuál es la diferencia entre let y const?',
    codeBlockLanguage: null,
    codeBlockContent: null,
    explanation: 'const no permite reasignación',
    difficulty: 'INTERMEDIO',
    status: 'ACTIVE',
    avgResponseTimeSeconds: 0,
    discriminationIndex: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    options: [
      { id: 'opt-a', label: 'A', text: 'Option A', isCorrect: false, explanation: null, selectionRate: 0, order: 0 },
      { id: 'opt-b', label: 'B', text: 'Option B', isCorrect: true, explanation: null, selectionRate: 0, order: 1 },
      { id: 'opt-c', label: 'C', text: 'Option C', isCorrect: false, explanation: null, selectionRate: 0, order: 2 },
      { id: 'opt-d', label: 'D', text: 'Option D', isCorrect: false, explanation: null, selectionRate: 0, order: 3 },
    ],
    author: { id: 'user-1', username: 'testuser', displayName: 'Test User' },
  };

  const createDto = {
    code: 'NEW-Q-001',
    type: 'MCQ_4' as any,
    prompt: '¿Pregunta de prueba?',
    difficulty: 'INTERMEDIO' as any,
    options: [
      { label: 'A', text: 'A', isCorrect: false },
      { label: 'B', text: 'B', isCorrect: true },
      { label: 'C', text: 'C', isCorrect: false },
      { label: 'D', text: 'D', isCorrect: false },
    ],
  };

  beforeEach(async () => {
    prisma = {
      question: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
      },
      questionOption: {
        deleteMany: jest.fn(),
        createMany: jest.fn(),
        create: jest.fn(),
      },
      $transaction: jest.fn(async (ops) => {
        if (typeof ops === 'function') {
          return ops(prisma);
        }
        return Promise.all(ops);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuestionsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<QuestionsService>(QuestionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // findAll
  // ==========================================================================
  describe('findAll', () => {
    it('should return paginated questions with defaults', async () => {
      prisma.question.findMany.mockResolvedValue([mockQuestion]);
      prisma.question.count.mockResolvedValue(1);

      const result = await service.findAll({});

      expect(prisma.question.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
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

    it('should filter by type, difficulty and status', async () => {
      prisma.question.findMany.mockResolvedValue([]);
      prisma.question.count.mockResolvedValue(0);

      await service.findAll({
        type: 'MCQ_4' as any,
        difficulty: 'EXPERTO' as any,
        status: 'ACTIVE' as any,
      });

      expect(prisma.question.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            type: 'MCQ_4',
            difficulty: 'EXPERTO',
            status: 'ACTIVE',
          }),
        }),
      );
    });

    it('should filter by quizSlug using relation', async () => {
      prisma.question.findMany.mockResolvedValue([]);
      prisma.question.count.mockResolvedValue(0);

      await service.findAll({ quizSlug: 'es-modern-js' });

      expect(prisma.question.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            quizzes: { some: { quiz: { slug: 'es-modern-js' } } },
          }),
        }),
      );
    });

    it('should search in prompt and code', async () => {
      prisma.question.findMany.mockResolvedValue([]);
      prisma.question.count.mockResolvedValue(0);

      await service.findAll({ search: 'javascript' });

      const whereCall = prisma.question.findMany.mock.calls[0][0].where;
      expect(whereCall.OR).toHaveLength(2);
      expect(whereCall.OR[0].prompt.contains).toBe('javascript');
      expect(whereCall.OR[1].code.contains).toBe('javascript');
    });

    it('should paginate correctly', async () => {
      prisma.question.findMany.mockResolvedValue([]);
      prisma.question.count.mockResolvedValue(100);

      const result = await service.findAll({ page: 2, pageSize: 25 });

      expect(prisma.question.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 25, take: 25 }),
      );
      expect(result.meta.totalPages).toBe(4);
    });
  });

  // ==========================================================================
  // findByCode
  // ==========================================================================
  describe('findByCode', () => {
    it('should return question when found', async () => {
      prisma.question.findUnique.mockResolvedValue(mockQuestion);

      const result = await service.findByCode('JS-Q-001');

      expect(result).toEqual(mockQuestion);
      expect(prisma.question.findUnique).toHaveBeenCalledWith({
        where: { code: 'JS-Q-001' },
        select: expect.any(Object),
      });
    });

    it('should throw NotFoundException when not found', async () => {
      prisma.question.findUnique.mockResolvedValue(null);

      await expect(service.findByCode('noexiste')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findByCode('noexiste')).rejects.toThrow(
        'Pregunta "noexiste" no encontrada',
      );
    });
  });

  // ==========================================================================
  // create
  // ==========================================================================
  describe('create', () => {
    it('should create a question with valid options', async () => {
      prisma.question.findUnique.mockResolvedValue(null);
      prisma.question.create.mockResolvedValue(mockQuestion);

      const result = await service.create(createDto as any, 'user-1');

      expect(prisma.question.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            code: 'NEW-Q-001',
            authorId: 'user-1',
            options: expect.objectContaining({
              create: expect.any(Array),
            }),
          }),
        }),
      );
      expect(result).toEqual(mockQuestion);
    });

    it('should throw BadRequestException if no option is correct', async () => {
      const invalidDto = {
        ...createDto,
        options: [
          { label: 'A', text: 'A', isCorrect: false },
          { label: 'B', text: 'B', isCorrect: false },
        ],
      };

      await expect(
        service.create(invalidDto as any, 'user-1'),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.create(invalidDto as any, 'user-1'),
      ).rejects.toThrow('Debe haber al menos una opción correcta');
    });

    it('should throw ConflictException if code already exists', async () => {
      prisma.question.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(
        service.create(createDto as any, 'user-1'),
      ).rejects.toThrow(ConflictException);
      await expect(
        service.create(createDto as any, 'user-1'),
      ).rejects.toThrow('Ya existe pregunta con code "NEW-Q-001"');
    });

    it('should preserve option order based on array index', async () => {
      prisma.question.findUnique.mockResolvedValue(null);
      prisma.question.create.mockResolvedValue(mockQuestion);

      await service.create(createDto as any, 'user-1');

      const createCall = prisma.question.create.mock.calls[0][0];
      const options = createCall.data.options.create;

      expect(options[0].order).toBe(0);
      expect(options[1].order).toBe(1);
      expect(options[2].order).toBe(2);
      expect(options[3].order).toBe(3);
    });
  });

  // ==========================================================================
  // update
  // ==========================================================================
  describe('update', () => {
    it('should update question without changing options', async () => {
      prisma.question.findUnique.mockResolvedValue({ id: 'q-1', code: 'JS-Q-001' });
      prisma.question.update.mockResolvedValue({
        ...mockQuestion,
        prompt: 'Updated prompt',
      });

      const result = await service.update('JS-Q-001', {
        prompt: 'Updated prompt',
      });

      expect(prisma.questionOption.deleteMany).not.toHaveBeenCalled();
      expect(prisma.question.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { code: 'JS-Q-001' },
          data: expect.objectContaining({
            prompt: 'Updated prompt',
          }),
        }),
      );
      expect(result.prompt).toBe('Updated prompt');
    });

    it('should update question and recreate options in transaction', async () => {
      prisma.question.findUnique.mockResolvedValue({ id: 'q-1', code: 'JS-Q-001' });
      prisma.questionOption.deleteMany.mockResolvedValue({ count: 4 });
      prisma.question.update.mockResolvedValue(mockQuestion);

      await service.update('JS-Q-001', {
        options: [
          { label: 'A', text: 'New A', isCorrect: false },
          { label: 'B', text: 'New B', isCorrect: true },
        ],
      } as any);

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.questionOption.deleteMany).toHaveBeenCalledWith({
        where: { questionId: 'q-1' },
      });
      expect(prisma.question.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            options: expect.objectContaining({
              create: expect.any(Array),
            }),
          }),
        }),
      );
    });

    it('should throw NotFoundException if question does not exist', async () => {
      prisma.question.findUnique.mockResolvedValue(null);

      await expect(
        service.update('noexiste', { prompt: 'X' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if updated options have no correct answer', async () => {
      prisma.question.findUnique.mockResolvedValue({ id: 'q-1', code: 'JS-Q-001' });
      prisma.questionOption.deleteMany.mockResolvedValue({ count: 4 });

      await expect(
        service.update('JS-Q-001', {
          options: [
            { label: 'A', text: 'A', isCorrect: false },
            { label: 'B', text: 'B', isCorrect: false },
          ],
        } as any),
      ).rejects.toThrow('Debe haber al menos una opción correcta');
    });
  });

  // ==========================================================================
  // remove
  // ==========================================================================
  describe('remove', () => {
    it('should soft-delete (ARCHIVED) question', async () => {
      prisma.question.findUnique.mockResolvedValue({ id: 'q-1', code: 'JS-Q-001' });
      prisma.question.update.mockResolvedValue({});

      const result = await service.remove('JS-Q-001');

      expect(prisma.question.update).toHaveBeenCalledWith({
        where: { code: 'JS-Q-001' },
        data: { status: 'ARCHIVED' },
      });
      expect(result.success).toBe(true);
      expect(result.message).toContain('JS-Q-001');
    });

    it('should throw NotFoundException if question does not exist', async () => {
      prisma.question.findUnique.mockResolvedValue(null);

      await expect(service.remove('noexiste')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
