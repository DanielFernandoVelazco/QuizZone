import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let prisma: any;

  const mockCategory = {
    id: 'cat-1',
    slug: 'tecnologia',
    name: 'Tecnología & Dev',
    description: 'Python, JavaScript moderno, arquitecturas cloud',
    icon: 'terminal',
    color: 'secondary',
    difficultyDefault: 'EXPERTO',
    tags: ['Python', 'JavaScript'],
    popularity: 95,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const createDto = {
    slug: 'nueva-categoria',
    name: 'Nueva Categoría',
    description: 'Descripción de prueba',
    icon: 'star',
    color: 'primary',
    difficultyDefault: 'INTERMEDIO' as any,
    tags: ['tag1', 'tag2'],
    popularity: 50,
  };

  beforeEach(async () => {
    prisma = {
      category: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // findAll
  // ==========================================================================
  describe('findAll', () => {
    it('should return paginated categories with defaults', async () => {
      prisma.category.findMany.mockResolvedValue([mockCategory]);
      prisma.category.count.mockResolvedValue(1);

      const result = await service.findAll({});

      expect(prisma.category.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { isActive: true },
          orderBy: { popularity: 'desc' },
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

    it('should search in name, description and tags', async () => {
      prisma.category.findMany.mockResolvedValue([]);
      prisma.category.count.mockResolvedValue(0);

      await service.findAll({ search: 'javascript' });

      const whereCall = prisma.category.findMany.mock.calls[0][0].where;
      expect(whereCall.OR).toBeDefined();
      expect(whereCall.OR).toHaveLength(3);
      expect(whereCall.OR[0].name.contains).toBe('javascript');
      expect(whereCall.OR[1].description.contains).toBe('javascript');
      expect(whereCall.OR[2].tags.has).toBe('javascript');
    });

    it('should filter by difficultyDefault', async () => {
      prisma.category.findMany.mockResolvedValue([]);
      prisma.category.count.mockResolvedValue(0);

      await service.findAll({ difficulty: 'EXPERTO' as any });

      expect(prisma.category.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            difficultyDefault: 'EXPERTO',
          }),
        }),
      );
    });

    it('should sort by specified field and order', async () => {
      prisma.category.findMany.mockResolvedValue([]);
      prisma.category.count.mockResolvedValue(0);

      await service.findAll({ sort: 'name', order: 'asc' });

      expect(prisma.category.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'asc' },
        }),
      );
    });

    it('should paginate correctly', async () => {
      prisma.category.findMany.mockResolvedValue([]);
      prisma.category.count.mockResolvedValue(50);

      const result = await service.findAll({ page: 3, pageSize: 10 });

      expect(prisma.category.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20, take: 10 }),
      );
      expect(result.meta.totalPages).toBe(5);
    });

    it('should always filter isActive=true even without explicit filter', async () => {
      prisma.category.findMany.mockResolvedValue([]);
      prisma.category.count.mockResolvedValue(0);

      await service.findAll({ search: 'tecno', difficulty: 'EXPERTO' as any });

      const whereCall = prisma.category.findMany.mock.calls[0][0].where;
      expect(whereCall.isActive).toBe(true);
    });
  });

  // ==========================================================================
  // findBySlug
  // ==========================================================================
  describe('findBySlug', () => {
    it('should return category when found', async () => {
      prisma.category.findUnique.mockResolvedValue(mockCategory);

      const result = await service.findBySlug('tecnologia');

      expect(result).toEqual(mockCategory);
      expect(prisma.category.findUnique).toHaveBeenCalledWith({
        where: { slug: 'tecnologia' },
      });
    });

    it('should throw NotFoundException when not found', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.findBySlug('noexiste')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findBySlug('noexiste')).rejects.toThrow(
        'Categoría "noexiste" no encontrada',
      );
    });
  });

  // ==========================================================================
  // create
  // ==========================================================================
  describe('create', () => {
    it('should create a category successfully', async () => {
      prisma.category.findUnique.mockResolvedValue(null);
      prisma.category.create.mockResolvedValue({
        id: 'cat-new',
        ...createDto,
      });

      const result = await service.create(createDto as any);

      expect(prisma.category.create).toHaveBeenCalledWith({
        data: createDto,
      });
      expect(result.slug).toBe('nueva-categoria');
    });

    it('should throw ConflictException if slug already exists', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(service.create(createDto as any)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.create(createDto as any)).rejects.toThrow(
        'Ya existe una categoría con slug "nueva-categoria"',
      );
      expect(prisma.category.create).not.toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // update
  // ==========================================================================
  describe('update', () => {
    it('should update category successfully', async () => {
      prisma.category.findUnique.mockResolvedValue(mockCategory);
      prisma.category.update.mockResolvedValue({
        ...mockCategory,
        name: 'Nuevo Nombre',
      });

      const result = await service.update('tecnologia', {
        name: 'Nuevo Nombre',
      });

      expect(prisma.category.update).toHaveBeenCalledWith({
        where: { slug: 'tecnologia' },
        data: { name: 'Nuevo Nombre' },
      });
      expect(result.name).toBe('Nuevo Nombre');
    });

    it('should throw NotFoundException if category does not exist', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(
        service.update('noexiste', { name: 'X' }),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.update('noexiste', { name: 'X' }),
      ).rejects.toThrow('Categoría "noexiste" no encontrada');
    });
  });

  // ==========================================================================
  // remove (soft delete)
  // ==========================================================================
  describe('remove', () => {
    it('should soft-delete category (isActive=false)', async () => {
      prisma.category.findUnique.mockResolvedValue(mockCategory);
      prisma.category.update.mockResolvedValue({
        ...mockCategory,
        isActive: false,
      });

      const result = await service.remove('tecnologia');

      expect(prisma.category.update).toHaveBeenCalledWith({
        where: { slug: 'tecnologia' },
        data: { isActive: false },
      });
      expect(result.success).toBe(true);
      expect(result.message).toContain('tecnologia');
    });

    it('should throw NotFoundException if category does not exist', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.remove('noexiste')).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.category.update).not.toHaveBeenCalled();
    });
  });
});
