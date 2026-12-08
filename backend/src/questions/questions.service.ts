import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateQuestionDto,
  QueryQuestionsDto,
  UpdateQuestionDto,
} from './dto';

const QUESTION_SELECT = {
  id: true,
  code: true,
  type: true,
  prompt: true,
  codeBlockLanguage: true,
  codeBlockContent: true,
  explanation: true,
  difficulty: true,
  status: true,
  avgResponseTimeSeconds: true,
  discriminationIndex: true,
  createdAt: true,
  updatedAt: true,
  options: {
    select: {
      id: true,
      label: true,
      text: true,
      isCorrect: true,
      explanation: true,
      selectionRate: true,
      order: true,
    },
    orderBy: { order: 'asc' as const },
  },
  author: {
    select: { id: true, username: true, displayName: true },
  },
} as const;

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryQuestionsDto) {
    const {
      search,
      type,
      difficulty,
      status,
      quizSlug,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      pageSize = 20,
    } = query;

    const where: Prisma.QuestionWhereInput = {
      ...(type && { type }),
      ...(difficulty && { difficulty }),
      ...(status && { status }),
      ...(quizSlug && { quizzes: { some: { quiz: { slug: quizSlug } } } }),
      ...(search && {
        OR: [
          { prompt: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.question.findMany({
        where,
        select: QUESTION_SELECT,
        orderBy: { [sort]: order },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.question.count({ where }),
    ]);

    return {
      data: items,
      meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
    };
  }

  async findByCode(code: string) {
    const question = await this.prisma.question.findUnique({
      where: { code },
      select: QUESTION_SELECT,
    });

    if (!question) {
      throw new NotFoundException(`Pregunta "${code}" no encontrada`);
    }

    return question;
  }

  async create(dto: CreateQuestionDto, authorId: string) {
    const { options, ...questionData } = dto;

    const correctCount = options.filter((o) => o.isCorrect).length;
    if (correctCount === 0) {
      throw new BadRequestException('Debe haber al menos una opción correcta');
    }
    if (correctCount > 1 && dto.type !== undefined) {
      throw new BadRequestException(
        'Solo puede haber una opción correcta (MCQ de selección única)',
      );
    }

    const existing = await this.prisma.question.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException(`Ya existe pregunta con code "${dto.code}"`);
    }

    return this.prisma.question.create({
      data: {
        ...questionData,
        authorId,
        options: {
          create: options.map((opt, idx) => ({
            label: opt.label,
            text: opt.text,
            isCorrect: opt.isCorrect,
            explanation: opt.explanation,
            order: idx,
          })),
        },
      },
      select: QUESTION_SELECT,
    });
  }

  async update(code: string, dto: UpdateQuestionDto) {
    const existing = await this.prisma.question.findUnique({ where: { code } });
    if (!existing) {
      throw new NotFoundException(`Pregunta "${code}" no encontrada`);
    }

    const { options, ...questionData } = dto;

    return this.prisma.$transaction(async (tx) => {
      if (options && options.length > 0) {
        const correctCount = options.filter((o) => o.isCorrect).length;
        if (correctCount === 0) {
          throw new BadRequestException('Debe haber al menos una opción correcta');
        }

        await tx.questionOption.deleteMany({
          where: { questionId: existing.id },
        });
      }

      return tx.question.update({
        where: { code },
        data: {
          ...questionData,
          ...(options && {
            options: {
              create: options.map((opt, idx) => ({
                label: opt.label,
                text: opt.text,
                isCorrect: opt.isCorrect,
                explanation: opt.explanation,
                order: idx,
              })),
            },
          }),
        },
        select: QUESTION_SELECT,
      });
    });
  }

  async remove(code: string) {
    const existing = await this.prisma.question.findUnique({ where: { code } });
    if (!existing) {
      throw new NotFoundException(`Pregunta "${code}" no encontrada`);
    }

    await this.prisma.question.update({
      where: { code },
      data: { status: 'ARCHIVED' },
    });

    return { success: true, message: `Pregunta "${code}" archivada` };
  }
}
