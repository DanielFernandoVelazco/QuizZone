import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes, randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { LoginDto, RegisterDto } from './dto';
import type { AuthUser } from './decorators';

const BCRYPT_ROUNDS = 12;
const REFRESH_TOKEN_BYTES = 48;

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    refreshExpiresAt: Date;
}

export interface AuthResponse {
    user: AuthUser;
    tokens: AuthTokens;
}

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwt: JwtService,
        private readonly config: ConfigService,
        private readonly redis: RedisService,
    ) { }

    async register(dto: RegisterDto): Promise<AuthResponse> {
        const existing = await this.prisma.user.findFirst({
            where: {
                OR: [{ email: dto.email }, { username: dto.username }],
            },
            select: { email: true, username: true },
        });

        if (existing) {
            if (existing.email === dto.email) {
                throw new ConflictException('Este email ya está registrado');
            }
            throw new ConflictException('Este username ya está en uso');
        }

        const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                username: dto.username,
                displayName: dto.displayName,
                passwordHash,
                role: Role.USER,
            },
            select: {
                id: true,
                email: true,
                username: true,
                displayName: true,
                role: true,
            },
        });

        const tokens = await this.issueTokens(user as AuthUser);

        return {
            user: user as AuthUser,
            tokens,
        };
    }

    async login(dto: LoginDto): Promise<AuthResponse> {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
            select: {
                id: true,
                email: true,
                username: true,
                displayName: true,
                role: true,
                passwordHash: true,
            },
        });

        if (!user || !user.passwordHash) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const valid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!valid) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        await this.prisma.$transaction([
            this.prisma.refreshToken.updateMany({
                where: { userId: user.id, revokedAt: null },
                data: { revokedAt: new Date() },
            }),
            this.prisma.user.update({
                where: { id: user.id },
                data: { isOnline: true },
            }),
        ]);

        const { passwordHash: _omit, ...safeUser } = user;
        void _omit;

        const tokens = await this.issueTokens(safeUser as AuthUser);

        return {
            user: safeUser as AuthUser,
            tokens,
        };
    }

    async refresh(refreshToken: string): Promise<AuthResponse> {
        if (!refreshToken) {
            throw new UnauthorizedException('Refresh token ausente');
        }

        const tokenHash = this.hashToken(refreshToken);

        const record = await this.prisma.refreshToken.findUnique({
            where: { tokenHash },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        displayName: true,
                        role: true,
                    },
                },
            },
        });

        if (!record || record.revokedAt || record.expiresAt < new Date()) {
            throw new UnauthorizedException('Refresh token inválido o expirado');
        }

        await this.prisma.refreshToken.update({
            where: { id: record.id },
            data: { revokedAt: new Date() },
        });

        const tokens = await this.issueTokens(record.user as AuthUser);

        return {
            user: record.user as AuthUser,
            tokens,
        };
    }

    /**
     * Logout: revoca refresh token en DB + añade access token JWT a blacklist en Redis
     * para que deje de ser aceptado aunque el cliente lo reenvíe.
     */
    async logout(
        refreshToken: string | undefined,
        accessToken: string | undefined,
    ): Promise<void> {
        if (refreshToken) {
            const tokenHash = this.hashToken(refreshToken);
            await this.prisma.refreshToken.updateMany({
                where: { tokenHash, revokedAt: null },
                data: { revokedAt: new Date() },
            });
        }

        if (accessToken) {
            try {
                const payload = await this.jwt.verifyAsync<{ jti?: string; exp?: number }>(
                    accessToken,
                    { secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET') },
                );

                if (payload.jti && payload.exp) {
                    const ttl = payload.exp - Math.floor(Date.now() / 1000);
                    await this.redis.blacklistJwt(payload.jti, ttl);
                }
            } catch {
                // Si el token ya está expirado o es inválido, no hay nada que blacklistear
            }
        }
    }

    private async issueTokens(user: AuthUser): Promise<AuthTokens> {
        const jti = randomUUID();

        const accessToken = await this.jwt.signAsync(
            {
                sub: user.id,
                email: user.email,
                username: user.username,
                role: user.role,
                jti,
            },
            {
                secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
                expiresIn: this.config.get<string>('JWT_ACCESS_EXPIRES_IN', '15m'),
            } as Parameters<JwtService['signAsync']>[1],
        );

        const refreshToken = randomBytes(REFRESH_TOKEN_BYTES).toString('hex');
        const tokenHash = this.hashToken(refreshToken);
        const refreshExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        await this.prisma.refreshToken.create({
            data: {
                userId: user.id,
                tokenHash,
                expiresAt: refreshExpiresAt,
            },
        });

        return { accessToken, refreshToken, refreshExpiresAt };
    }

    private hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }
}