import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateQuizDto,
  QueryQuizzesDto,
  UpdateQuizDto,
} from './dto';

// Datos que devolvemos al público (sin info sensible del autor)
const QUIZ_LIST_SELECT = {
  id: true,
  code: true,
  slug: true,
  title: true,
  description: true,
  imageUrl: true,
  difficulty: true,
  mode: true,
  questionCount: true,
  estimatedMinutes: true,
  xpReward: true,
  status: true,
  isFeatured: true,
  playCount: true,
  avgRating: true,
  ratingCount: true,
  publishedAt: true,
  createdAt: true,
  category: {
    select: { id: true, slug: true, name: true, icon: true, color: true },
  },
  tags: {
    select: { tag: { select: { id: true, name: true } } },
  },
} as const;

@Injectable()
export class QuizzesService {
  constructor(private readonly prisma: PrismaService) { }

  async findAll(query: QueryQuizzesDto) {
    const {
      search,
      categorySlug,
      difficulty,
      mode,
      status,
      isFeatured,
      tag,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      pageSize = 20,
    } = query;

    const where: Prisma.QuizWhereInput = {
      ...(status ? { status } : { status: 'PUBLISHED' }),
      ...(difficulty && { difficulty }),
      ...(mode && { mode }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(categorySlug && { category: { slug: categorySlug } }),
      ...(tag && { tags: { some: { tag: { name: tag } } } }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.quiz.findMany({
        where,
        select: QUIZ_LIST_SELECT,
        orderBy: { [sort]: order },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.quiz.count({ where }),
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
    const quiz = await this.prisma.quiz.findUnique({
      where: { slug },
      select: {
        ...QUIZ_LIST_SELECT,
        lives: true,
        secondsPerQuestion: true,
        requiredAccuracy: true,
        coinReward: true,
        version: true,
        season: true,
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            isVerified: true,
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz "${slug}" no encontrado`);
    }

    return quiz;
  }

  async create(dto: CreateQuizDto, authorId: string) {
    const { tags, ...quizData } = dto;

    const existing = await this.prisma.quiz.findFirst({
      where: { OR: [{ slug: dto.slug }, { code: dto.code }] },
      select: { slug: true, code: true },
    });

    if (existing) {
      if (existing.slug === dto.slug) {
        throw new ConflictException(`Ya existe un quiz con slug "${dto.slug}"`);
      }
      throw new ConflictException(`Ya existe un quiz con code "${dto.code}"`);
    }

    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    return this.prisma.quiz.create({
      data: {
        ...quizData,
        authorId,
        ...(dto.status === 'PUBLISHED' && { publishedAt: new Date() }),
        ...(tags &&
          tags.length > 0 && {
          tags: {
            create: await Promise.all(
              tags.map(async (name) => {
                const tag = await this.prisma.tag.upsert({
                  where: { name },
                  create: { name },
                  update: {},
                });
                return { tagId: tag.id };
              }),
            ),
          },
        }),
      },
      select: QUIZ_LIST_SELECT,
    });
  }

  async update(slug: string, dto: UpdateQuizDto) {
    const existing = await this.prisma.quiz.findUnique({ where: { slug } });

    if (!existing) {
      throw new NotFoundException(`Quiz "${slug}" no encontrado`);
    }

    const { tags, ...quizData } = dto;

    // Si cambia status a PUBLISHED y no tenía publishedAt, lo seteamos
    const publishedAt =
      dto.status === 'PUBLISHED' && !existing.publishedAt
        ? new Date()
        : undefined;

    return this.prisma.quiz.update({
      where: { slug },
      data: {
        ...quizData,
        ...(publishedAt && { publishedAt }),
        ...(tags !== undefined && {
          tags: {
            deleteMany: {},
            ...(tags.length > 0 && {
              create: await Promise.all(
                tags.map(async (name) => {
                  const tag = await this.prisma.tag.upsert({
                    where: { name },
                    create: { name },
                    update: {},
                  });
                  return { tagId: tag.id };
                }),
              ),
            }),
          },
        }),
      },
      select: QUIZ_LIST_SELECT,
    });
  }

  async publish(slug: string) {
    return this.update(slug, { status: 'PUBLISHED' });
  }

  async unpublish(slug: string) {
    return this.update(slug, { status: 'DRAFT' });
  }

  async remove(slug: string) {
    const existing = await this.prisma.quiz.findUnique({ where: { slug } });

    if (!existing) {
      throw new NotFoundException(`Quiz "${slug}" no encontrado`);
    }

    // Soft delete: ARCHIVED
    await this.prisma.quiz.update({
      where: { slug },
      data: { status: 'ARCHIVED' },
    });

    return { success: true, message: `Quiz "${slug}" archivado` };
  }

  /**
 * Devuelve las preguntas de un quiz SIN las respuestas correctas.
 * Es lo que consume el frontend al iniciar una partida.
 */
  async getQuestionsForPlay(slug: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { slug },
      select: {
        id: true,
        code: true,
        slug: true,
        title: true,
        lives: true,
        secondsPerQuestion: true,
        xpReward: true,
        coinReward: true,
        requiredAccuracy: true,
        questions: {
          orderBy: { order: 'asc' },
          select: {
            order: true,
            points: true,
            question: {
              select: {
                id: true,
                code: true,
                type: true,
                prompt: true,
                codeBlockLanguage: true,
                codeBlockContent: true,
                difficulty: true,
                options: {
                  orderBy: { order: 'asc' },
                  select: {
                    id: true,
                    label: true,
                    text: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz "${slug}" no encontrado`);
    }

    if (quiz.questions.length === 0) {
      throw new NotFoundException(
        `El quiz "${slug}" no tiene preguntas disponibles`,
      );
    }

    return {
      quiz: {
        id: quiz.id,
        code: quiz.code,
        slug: quiz.slug,
        title: quiz.title,
        lives: quiz.lives,
        secondsPerQuestion: quiz.secondsPerQuestion,
        xpReward: quiz.xpReward,
        coinReward: quiz.coinReward,
        requiredAccuracy: quiz.requiredAccuracy,
        totalQuestions: quiz.questions.length,
      },
      questions: quiz.questions.map((q) => ({
        order: q.order,
        points: q.points,
        ...q.question,
      })),
    };
  }


  async getQuestionsForAdmin(slug: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        title: true,
        code: true,
        questions: {
          orderBy: { order: 'asc' },
          select: {
            order: true,
            points: true,
            question: {
              select: {
                id: true,
                code: true,
                type: true,
                prompt: true,
                difficulty: true,
                status: true,
                author: { select: { displayName: true, username: true } },
                options: {
                  orderBy: { order: 'asc' },
                  select: {
                    id: true,
                    label: true,
                    text: true,
                    isCorrect: true,
                    explanation: true,
                    order: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz "${slug}" no encontrado`);
    }

    return quiz;
  }

  async linkQuestion(slug: string, questionId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!quiz) throw new NotFoundException(`Quiz "${slug}" no encontrado`);

    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
      select: { id: true },
    });
    if (!question) throw new NotFoundException('Pregunta no encontrada');

    const existing = await this.prisma.quizQuestion.findUnique({
      where: { quizId_questionId: { quizId: quiz.id, questionId } },
    });
    if (existing) {
      throw new ConflictException('La pregunta ya está vinculada a este quiz');
    }

    const maxOrder = await this.prisma.quizQuestion.aggregate({
      where: { quizId: quiz.id },
      _max: { order: true },
    });
    const nextOrder = (maxOrder._max.order ?? -1) + 1;

    await this.prisma.$transaction([
      this.prisma.quizQuestion.create({
        data: { quizId: quiz.id, questionId, order: nextOrder },
      }),
      this.prisma.quiz.update({
        where: { id: quiz.id },
        data: { questionCount: { increment: 1 } },
      }),
    ]);

    return { success: true, order: nextOrder };
  }

  async unlinkQuestion(slug: string, questionId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!quiz) throw new NotFoundException(`Quiz "${slug}" no encontrado`);

    const existing = await this.prisma.quizQuestion.findUnique({
      where: { quizId_questionId: { quizId: quiz.id, questionId } },
    });
    if (!existing) {
      throw new NotFoundException('La pregunta no está vinculada a este quiz');
    }

    await this.prisma.$transaction([
      this.prisma.quizQuestion.delete({
        where: { quizId_questionId: { quizId: quiz.id, questionId } },
      }),
      this.prisma.quiz.update({
        where: { id: quiz.id },
        data: { questionCount: { decrement: 1 } },
      }),
    ]);

    // Compactar orders: reasignar 0, 1, 2... a los restantes
    const remaining = await this.prisma.quizQuestion.findMany({
      where: { quizId: quiz.id },
      orderBy: { order: 'asc' },
      select: { questionId: true },
    });

    if (remaining.length > 0) {
      await this.prisma.$transaction(
        remaining.map((r, idx) =>
          this.prisma.quizQuestion.update({
            where: {
              quizId_questionId: {
                quizId: quiz.id,
                questionId: r.questionId,
              },
            },
            data: { order: idx },
          }),
        ),
      );
    }

    return { success: true };
  }
}
