import { Controller, Get, Param, Query } from '@nestjs/common';
import { CurrentUser, Public } from '../auth/decorators';
import type { AuthUser } from '../auth/decorators';
import { RankingService } from './ranking.service';

@Controller('ranking')
export class RankingController {
  constructor(private readonly rankingService: RankingService) {}

  @Public()
  @Get()
  global(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.rankingService.global(
      page ? parseInt(page, 10) : 1,
      pageSize ? parseInt(pageSize, 10) : 50,
    );
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.rankingService.getMyPosition(user.id);
  }

  @Public()
  @Get('category/:slug')
  byCategory(
    @Param('slug') slug: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.rankingService.byCategory(
      slug,
      page ? parseInt(page, 10) : 1,
      pageSize ? parseInt(pageSize, 10) : 20,
    );
  }
}
