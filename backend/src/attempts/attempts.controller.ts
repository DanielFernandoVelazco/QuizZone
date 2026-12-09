import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators';
import type { AuthUser } from '../auth/decorators';
import { AttemptsService } from './attempts.service';
import { StartAttemptDto, SubmitAnswerDto } from './dto';

@Controller('attempts')
export class AttemptsController {
  constructor(private readonly attemptsService: AttemptsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  start(@CurrentUser() user: AuthUser, @Body() dto: StartAttemptDto) {
    return this.attemptsService.start(user.id, dto.quizSlug);
  }

  @Get('me')
  history(
    @CurrentUser() user: AuthUser,
    @Query('limit') limit?: string,
  ) {
    const parsed = limit ? parseInt(limit, 10) : 20;
    return this.attemptsService.history(user.id, Number.isNaN(parsed) ? 20 : parsed);
  }

  @Get(':id')
  getState(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.attemptsService.getState(user.id, id);
  }

  @Post(':id/answer')
  @HttpCode(HttpStatus.OK)
  submitAnswer(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: SubmitAnswerDto,
  ) {
    return this.attemptsService.submitAnswer(user.id, id, dto);
  }

  @Post(':id/pause')
  @HttpCode(HttpStatus.OK)
  pause(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.attemptsService.pause(user.id, id);
  }

  @Post(':id/resume')
  @HttpCode(HttpStatus.OK)
  resume(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.attemptsService.resume(user.id, id);
  }

  @Post(':id/finish')
  @HttpCode(HttpStatus.OK)
  finish(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.attemptsService.finish(user.id, id);
  }

  @Post(':id/abandon')
  @HttpCode(HttpStatus.OK)
  abandon(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.attemptsService.abandon(user.id, id);
  }

  @Get(':id/result')
  getResult(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.attemptsService.getResult(user.id, id);
  }

  @Get(':id/review')
  getReview(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.attemptsService.getReview(user.id, id);
  }
}
