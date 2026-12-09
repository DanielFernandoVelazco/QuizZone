import { Controller, Get, Param, Patch } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators';
import type { AuthUser } from '../auth/decorators';
import { AchievementsService } from './achievements.service';

@Controller('achievements')
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {}

  @Get()
  listAll(@CurrentUser() user: AuthUser) {
    return this.achievementsService.listAll(user.id);
  }

  @Get('summary')
  summary(@CurrentUser() user: AuthUser) {
    return this.achievementsService.getSummary(user.id);
  }

  @Get(':code')
  getOne(@CurrentUser() user: AuthUser, @Param('code') code: string) {
    return this.achievementsService.getOne(user.id, code);
  }

  @Patch(':id/toggle-featured')
  toggleFeatured(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.achievementsService.toggleFeatured(user.id, id);
  }
}
