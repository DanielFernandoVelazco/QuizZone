import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser, Public, Roles } from '../auth/decorators';
import type { AuthUser } from '../auth/decorators';
import { CreateQuizDto, QueryQuizzesDto, UpdateQuizDto } from './dto';
import { QuizzesService } from './quizzes.service';

@Controller('quizzes')
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) { }

  // ---- Públicos ----

  @Public()
  @Get()
  findAll(@Query() query: QueryQuizzesDto) {
    return this.quizzesService.findAll(query);
  }

  @Public()
  @Get(':slug/play')
  getQuestionsForPlay(@Param('slug') slug: string) {
    return this.quizzesService.getQuestionsForPlay(slug);
  }

  @Public()
  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.quizzesService.findBySlug(slug);
  }

  // ---- Admin / Creator ----

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Post()
  create(@Body() dto: CreateQuizDto, @CurrentUser() user: AuthUser) {
    return this.quizzesService.create(dto, user.id);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Patch(':slug')
  update(@Param('slug') slug: string, @Body() dto: UpdateQuizDto) {
    return this.quizzesService.update(slug, dto);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Post(':slug/publish')
  publish(@Param('slug') slug: string) {
    return this.quizzesService.publish(slug);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Post(':slug/unpublish')
  unpublish(@Param('slug') slug: string) {
    return this.quizzesService.unpublish(slug);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Delete(':slug')
  remove(@Param('slug') slug: string) {
    return this.quizzesService.remove(slug);
  }


  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Get(':slug/questions')
  getQuestionsForAdmin(@Param('slug') slug: string) {
    return this.quizzesService.getQuestionsForAdmin(slug);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Post(':slug/questions')
  linkQuestion(
    @Param('slug') slug: string,
    @Body() body: { questionId: string },
  ) {
    return this.quizzesService.linkQuestion(slug, body.questionId);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Delete(':slug/questions/:questionId')
  unlinkQuestion(
    @Param('slug') slug: string,
    @Param('questionId') questionId: string,
  ) {
    return this.quizzesService.unlinkQuestion(slug, questionId);
  }
}
