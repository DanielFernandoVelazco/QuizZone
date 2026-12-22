// Mock ioredis ANTES de los imports
const mockRedisInstance = {
  set: jest.fn(),
  exists: jest.fn(),
  ping: jest.fn(),
  quit: jest.fn(),
  on: jest.fn(),
};

jest.mock('ioredis', () => {
  return jest.fn().mockImplementation(() => mockRedisInstance);
});

jest.mock('@nestjs/config', () => ({
  ConfigService: class MockConfigService {},
}));

import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service';

describe('RedisService', () => {
  let service: RedisService;
  let config: any;

  beforeEach(async () => {
    jest.clearAllMocks();
    config = {
      get: jest.fn((key: string, def?: any) => def ?? 'redis://localhost:6379'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RedisService,
        { provide: ConfigService, useValue: config },
      ],
    }).compile();

    service = module.get<RedisService>(RedisService);
  });

  it('should be defined and instantiate Redis client', () => {
    expect(service).toBeDefined();
    // Se registraron los event listeners
    expect(mockRedisInstance.on).toHaveBeenCalledWith('connect', expect.any(Function));
    expect(mockRedisInstance.on).toHaveBeenCalledWith('error', expect.any(Function));
  });

  // ==========================================================================
  // blacklistJwt
  // ==========================================================================
  describe('blacklistJwt', () => {
    it('should set key with TTL', async () => {
      await service.blacklistJwt('jti-123', 900);

      expect(mockRedisInstance.set).toHaveBeenCalledWith(
        'jwt:blacklist:jti-123',
        '1',
        'EX',
        900,
      );
    });

    it('should not set if TTL is 0', async () => {
      await service.blacklistJwt('jti-123', 0);

      expect(mockRedisInstance.set).not.toHaveBeenCalled();
    });

    it('should not set if TTL is negative', async () => {
      await service.blacklistJwt('jti-123', -100);

      expect(mockRedisInstance.set).not.toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // isJwtBlacklisted
  // ==========================================================================
  describe('isJwtBlacklisted', () => {
    it('should return true if key exists', async () => {
      mockRedisInstance.exists.mockResolvedValue(1);

      const result = await service.isJwtBlacklisted('jti-123');

      expect(result).toBe(true);
      expect(mockRedisInstance.exists).toHaveBeenCalledWith(
        'jwt:blacklist:jti-123',
      );
    });

    it('should return false if key does not exist', async () => {
      mockRedisInstance.exists.mockResolvedValue(0);

      const result = await service.isJwtBlacklisted('jti-123');

      expect(result).toBe(false);
    });
  });

  // ==========================================================================
  // ping
  // ==========================================================================
  describe('ping', () => {
    it('should return true if redis responds PONG', async () => {
      mockRedisInstance.ping.mockResolvedValue('PONG');

      const result = await service.ping();

      expect(result).toBe(true);
    });

    it('should return false if ping throws', async () => {
      mockRedisInstance.ping.mockRejectedValue(new Error('connection error'));

      const result = await service.ping();

      expect(result).toBe(false);
    });
  });

  // ==========================================================================
  // onModuleDestroy
  // ==========================================================================
  describe('onModuleDestroy', () => {
    it('should call quit on redis client', async () => {
      await service.onModuleDestroy();

      expect(mockRedisInstance.quit).toHaveBeenCalled();
    });
  });
});
