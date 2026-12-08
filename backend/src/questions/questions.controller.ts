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
import {
  CreateQuestionDto,
  QueryQuestionsDto,
  UpdateQuestionDto,
} from './dto';
import { QuestionsService } from './questions.service';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Get()
  findAll(@Query() query: QueryQuestionsDto) {
    return this.questionsService.findAll(query);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Get(':code')
  findByCode(@Param('code') code: string) {
    return this.questionsService.findByCode(code);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Post()
  create(@Body() dto: CreateQuestionDto, @CurrentUser() user: AuthUser) {
    return this.questionsService.create(dto, user.id);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER, Role.CREATOR)
  @Patch(':code')
  update(@Param('code') code: string, @Body() dto: UpdateQuestionDto) {
    return this.questionsService.update(code, dto);
  }

  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Delete(':code')
  remove(@Param('code') code: string) {
    return this.questionsService.remove(code);
  }
}
