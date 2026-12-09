import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators';
import type { AuthUser } from '../auth/decorators';
import { StatsService } from './stats.service';

@Controller('me')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('stats')
  getFullProfile(@CurrentUser() user: AuthUser) {
    return this.statsService.getFullProfile(user.id);
  }

  @Get('kpis')
  getKpis(@CurrentUser() user: AuthUser) {
    return this.statsService.getKpis(user.id);
  }
}
