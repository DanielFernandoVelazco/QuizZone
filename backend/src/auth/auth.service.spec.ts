jest.mock('@nestjs/jwt', () => ({
  JwtService: class MockJwtService {},
}));

jest.mock('@nestjs/config', () => ({
  ConfigService: class MockConfigService {},
}));

import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

jest.mock('bcryptjs');

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwt: any;
  let config: any;
  let redis: any;

  const mockUser = {
    id: 'user-123',
    email: 'test@test.com',
    username: 'testuser',
    displayName: 'Test User',
    passwordHash: 'hashed-password',
    role: Role.USER,
  };

  const mockUserWithoutPassword = {
    id: 'user-456',
    email: 'oauth@test.com',
    username: 'oauthuser',
    displayName: 'OAuth User',
    passwordHash: null,
    role: Role.USER,
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      refreshToken: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      $transaction: jest.fn((ops) => Promise.all(ops)),
    };

    jwt = {
      signAsync: jest.fn().mockResolvedValue('mock-jwt-token'),
      verifyAsync: jest.fn(),
    };

    config = {
      get: jest.fn((key: string, def?: any) => def ?? 'mock-value'),
      getOrThrow: jest.fn((key: string) => `${key}-value`),
    };

    redis = {
      blacklistJwt: jest.fn(),
      isJwtBlacklisted: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
        { provide: ConfigService, useValue: config },
        { provide: RedisService, useValue: redis },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================================================
  // register
  // ==========================================================================
  describe('register', () => {
    const registerDto = {
      email: 'new@test.com',
      username: 'newuser',
      displayName: 'New User',
      password: 'SuperSecret123',
    };

    it('should register a new user and return user + tokens', async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue(mockUser);

      const result = await service.register(registerDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('SuperSecret123', 12);
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: 'new@test.com',
          username: 'newuser',
          displayName: 'New User',
          passwordHash: 'hashed-password',
          role: Role.USER,
        },
        select: expect.any(Object),
      });
      expect(result.user).toEqual(mockUser);
      expect(result.tokens.accessToken).toBe('mock-jwt-token');
      expect(result.tokens.refreshToken).toMatch(/^[a-f0-9]{96}$/);
    });

    it('should throw ConflictException if email already exists', async () => {
      prisma.user.findFirst.mockResolvedValue({
        email: 'new@test.com',
        username: 'otheruser',
      });

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.register(registerDto)).rejects.toThrow(
        'Este email ya está registrado',
      );
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException if username already exists', async () => {
      prisma.user.findFirst.mockResolvedValue({
        email: 'other@test.com',
        username: 'newuser',
      });

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.register(registerDto)).rejects.toThrow(
        'Este username ya está en uso',
      );
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('should create a refresh token in DB on registration', async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue(mockUser);

      await service.register(registerDto);

      expect(prisma.refreshToken.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-123',
          tokenHash: expect.any(String),
          expiresAt: expect.any(Date),
        },
      });
    });
  });

  // ==========================================================================
  // login
  // ==========================================================================
  describe('login', () => {
    const loginDto = {
      email: 'test@test.com',
      password: 'SuperSecret123',
    };

    it('should login successfully and return user + tokens', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.login(loginDto);

      expect(bcrypt.compare).toHaveBeenCalledWith(
        'SuperSecret123',
        'hashed-password',
      );
      expect(prisma.$transaction).toHaveBeenCalled();
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: { isOnline: true },
      });
      expect(result.user).toEqual({
        id: 'user-123',
        email: 'test@test.com',
        username: 'testuser',
        displayName: 'Test User',
        role: Role.USER,
      });
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(result.tokens.accessToken).toBe('mock-jwt-token');
    });

    it('should throw UnauthorizedException if user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(loginDto)).rejects.toThrow(
        'Credenciales inválidas',
      );
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if password is wrong', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if user has no passwordHash (OAuth)', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUserWithoutPassword);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('should revoke all previous refresh tokens on login', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      await service.login(loginDto);

      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-123', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });

  // ==========================================================================
  // refresh
  // ==========================================================================
  describe('refresh', () => {
    const validRefreshToken = 'a'.repeat(96);

    it('should refresh tokens and rotate the old one', async () => {
      const futureDate = new Date(Date.now() + 1000 * 60 * 60 * 24);
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'token-123',
        tokenHash: 'hash',
        revokedAt: null,
        expiresAt: futureDate,
        user: {
          id: 'user-123',
          email: 'test@test.com',
          username: 'testuser',
          displayName: 'Test User',
          role: Role.USER,
        },
      });

      const result = await service.refresh(validRefreshToken);

      expect(prisma.refreshToken.update).toHaveBeenCalledWith({
        where: { id: 'token-123' },
        data: { revokedAt: expect.any(Date) },
      });
      expect(prisma.refreshToken.create).toHaveBeenCalled();
      expect(result.tokens.accessToken).toBe('mock-jwt-token');
      expect(result.user.id).toBe('user-123');
    });

    it('should throw if refresh token is missing', async () => {
      await expect(service.refresh('')).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.refresh('')).rejects.toThrow(
        'Refresh token ausente',
      );
    });

    it('should throw if refresh token is not found in DB', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(null);

      await expect(service.refresh(validRefreshToken)).rejects.toThrow(
        'Refresh token inválido o expirado',
      );
    });

    it('should throw if refresh token is revoked', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'token-123',
        revokedAt: new Date(),
        expiresAt: new Date(Date.now() + 10000),
        user: mockUser,
      });

      await expect(service.refresh(validRefreshToken)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw if refresh token is expired', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'token-123',
        revokedAt: null,
        expiresAt: new Date(Date.now() - 1000),
        user: mockUser,
      });

      await expect(service.refresh(validRefreshToken)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  // ==========================================================================
  // logout
  // ==========================================================================
  describe('logout', () => {
    const validRefreshToken = 'a'.repeat(96);

    it('should revoke refresh token in DB when provided', async () => {
      await service.logout(validRefreshToken, undefined);

      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { tokenHash: expect.any(String), revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
      expect(redis.blacklistJwt).not.toHaveBeenCalled();
    });

    it('should do nothing if no refresh token is provided', async () => {
      await service.logout(undefined, undefined);

      expect(prisma.refreshToken.updateMany).not.toHaveBeenCalled();
    });

    it('should blacklist access token JTI when provided', async () => {
      const futureExp = Math.floor(Date.now() / 1000) + 900;
      jwt.verifyAsync.mockResolvedValue({
        sub: 'user-123',
        jti: 'jti-abc-123',
        exp: futureExp,
      });

      await service.logout(validRefreshToken, 'mock-access-token');

      expect(jwt.verifyAsync).toHaveBeenCalled();
      expect(redis.blacklistJwt).toHaveBeenCalledWith(
        'jti-abc-123',
        expect.any(Number),
      );
      const [jti, ttl] = redis.blacklistJwt.mock.calls[0];
      expect(jti).toBe('jti-abc-123');
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(900);
    });

    it('should not crash if access token verification fails', async () => {
      jwt.verifyAsync.mockRejectedValue(new Error('invalid token'));

      await expect(
        service.logout(validRefreshToken, 'bad-token'),
      ).resolves.toBeUndefined();

      expect(redis.blacklistJwt).not.toHaveBeenCalled();
    });

    it('should not blacklist if access token has no jti', async () => {
      jwt.verifyAsync.mockResolvedValue({
        sub: 'user-123',
        exp: Math.floor(Date.now() / 1000) + 900,
      });

      await service.logout(validRefreshToken, 'token-without-jti');

      expect(redis.blacklistJwt).not.toHaveBeenCalled();
    });
  });
});
