import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Post,
    Req,
    Res,
    UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto';
import { CurrentUser, Public } from './decorators';
import type { AuthUser } from './decorators';
import { ApiBadRequestResponse, ApiBody, ApiConflictResponse, ApiCreatedResponse, ApiNonAuthoritativeInformationResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly config: ConfigService,
    ) { }

    @Public()
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Registrar usuario' })
    @ApiBody({ type: RegisterDto })
    @ApiCreatedResponse({ description: 'Usuario creado; setea cookies de sesión' })
    @ApiBadRequestResponse({ description: 'Datos inválidos' })
    @ApiConflictResponse({ description: 'Email o username ya en uso' })
    async register(
        @Body() dto: RegisterDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const result = await this.authService.register(dto);
        this.setCookies(res, result.tokens.accessToken, result.tokens.refreshToken);
        return { user: result.user };
    }

    @Public()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(
        @Body() dto: LoginDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const result = await this.authService.login(dto);
        this.setCookies(res, result.tokens.accessToken, result.tokens.refreshToken);
        return { user: result.user };
    }

    @Public()
    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    async refresh(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        const refreshToken = req.cookies?.['refresh_token'];
        const result = await this.authService.refresh(refreshToken);
        this.setCookies(res, result.tokens.accessToken, result.tokens.refreshToken);
        return { user: result.user };
    }

    @Public()
    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    async logout(
        @Req() req: Request,
        @Res({ passthrough: true }) res: Response,
    ) {
        await this.authService.logout(
            req.cookies?.['refresh_token'],
            req.cookies?.['access_token'],
        );

        const isProd = this.config.get('NODE_ENV') === 'production';
        const cookieOpts = {
            httpOnly: true,
            secure: isProd,
            sameSite: 'lax' as const,
            path: '/',
        };

        res.clearCookie('access_token', { ...cookieOpts, expires: new Date(0) });
        res.clearCookie('refresh_token', { ...cookieOpts, expires: new Date(0) });
    }

    @Get('me')
    me(@CurrentUser() user: AuthUser) {
        if (!user) throw new UnauthorizedException();
        return { user };
    }

    private setCookies(res: Response, accessToken: string, refreshToken: string) {
        const isProd = this.config.get('NODE_ENV') === 'production';

        res.cookie('access_token', accessToken, {
            httpOnly: true,
            secure: isProd,
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000,
            path: '/',
        });

        res.cookie('refresh_token', refreshToken, {
            httpOnly: true,
            secure: isProd,
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
            path: '/',
        });
    }
}