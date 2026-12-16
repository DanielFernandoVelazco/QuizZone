import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { IsEnum } from 'class-validator';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { CurrentUser, Roles } from '../auth/decorators';
import type { AuthUser } from '../auth/decorators';

class ChangeRoleDto {
  @IsEnum(Role)
  role: Role;
}

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Get('overview')
  overview() {
    return this.adminService.getOverview();
  }

  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Get('users')
  listUsers() {
    return this.adminService.listUsers();
  }

  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Patch('users/:id/role')
  changeRole(
    @Param('id') id: string,
    @Body() dto: ChangeRoleDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.adminService.changeUserRole(id, dto.role, actor.id);
  }


  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Get('analytics/overview')
  analyticsOverview() {
    return this.adminService.getAnalyticsOverview();
  }

  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Get('analytics/categories')
  analyticsCategories() {
    return this.adminService.getCategoryAccuracy();
  }

  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Get('analytics/retention')
  analyticsRetention() {
    return this.adminService.getRetentionCurve();
  }

  @Roles(Role.ADMIN, Role.SUPERUSER)
  @Get('analytics/critical-questions')
  analyticsCritical() {
    return this.adminService.getCriticalQuestions();
  }
}
