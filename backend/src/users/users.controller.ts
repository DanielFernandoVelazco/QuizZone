import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser, Roles, Public } from '../auth/decorators';
import type { AuthUser } from '../auth/decorators';
import { UpdateProfileDto } from './dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  // ---- Rutas del usuario autenticado (van PRIMERO para no chocar con :username) ----

  @Get('me')
  getMe(@CurrentUser() user: AuthUser) {
    return this.usersService.getMe(user.id);
  }

  @Patch('me')
  updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateMe(user.id, dto);
  }

  @Get('me/sessions')
  getSessions(@CurrentUser() user: AuthUser) {
    return this.usersService.getSessions(user.id);
  }

  @Delete('me/sessions/:sessionId')
  deleteSession(
    @CurrentUser() user: AuthUser,
    @Param('sessionId') sessionId: string,
  ) {
    return this.usersService.deleteSession(user.id, sessionId);
  }

  // ---- Endpoint SOLO para ADMIN/SUPERUSER (prueba el RolesGuard) ----

  @Get('admin/list')
  @Roles(Role.ADMIN, Role.SUPERUSER)
  listAllForAdmin() {
    return this.usersService.listAllForAdmin();
  }

  // ---- Rutas públicas: deben ir al final para no capturar /me ----

    @Public()
  @Get(':username/stats')
  getPublicStats(@Param('username') username: string) {
    return this.usersService.getPublicStats(username);
  }

  @Public()
  @Get(':username')
  getPublicProfile(@Param('username') username: string) {
    return this.usersService.getPublicProfile(username);
  }
}
