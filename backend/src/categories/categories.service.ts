import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCategoryDto,
  QueryCategoriesDto,
  UpdateCategoryDto,
} from './dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryCategoriesDto) {
    const {
      search,
      difficulty,
      sort = 'popularity',
      order = 'desc',
      page = 1,
      pageSize = 20,
    } = query;

    const where: Prisma.CategoryWhereInput = {
      isActive: true,
      ...(difficulty && { difficultyDefault: difficulty }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { tags: { has: search } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.category.findMany({
        where,
        orderBy: { [sort]: order },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.category.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
    });

    if (!category) {
      throw new NotFoundException(`Categoría "${slug}" no encontrada`);
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findUnique({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException(`Ya existe una categoría con slug "${dto.slug}"`);
    }

    return this.prisma.category.create({ data: dto });
  }

  async update(slug: string, dto: UpdateCategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { slug } });

    if (!existing) {
      throw new NotFoundException(`Categoría "${slug}" no encontrada`);
    }

    return this.prisma.category.update({
      where: { slug },
      data: dto,
    });
  }

  async remove(slug: string) {
    const existing = await this.prisma.category.findUnique({ where: { slug } });

    if (!existing) {
      throw new NotFoundException(`Categoría "${slug}" no encontrada`);
    }

    // Soft delete: solo marcamos como inactiva
    await this.prisma.category.update({
      where: { slug },
      data: { isActive: false },
    });

    return { success: true, message: `Categoría "${slug}" desactivada` };
  }
}
