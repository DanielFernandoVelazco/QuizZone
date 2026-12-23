import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { describe } from 'node:test';
import { AppModule } from '../src/app.module';
import {
  cleanupE2EUsers,
  createAdminAndLogin,
  registerAndLogin,
} from './e2e-helpers';

describe('Admin (e2e)', () => {
  let app: INestApplication;
  let adminCookies: string;
  let userCookies: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    await cleanupE2EUsers(app);

    const admin = await createAdminAndLogin(app);
    adminCookies = admin.cookies;

    const user = await registerAndLogin(app, 'nonadmin');
    userCookies = user.cookies;
  });

  afterAll(async () => {
    await cleanupE2EUsers(app);
    await app.close();
  });

  it('GET /api/admin/overview without auth → 401', async () => {
    await request(app.getHttpServer())
      .get('/api/admin/overview')
      .expect(401);
  });

  it('GET /api/admin/overview as USER → 403', async () => {
    await request(app.getHttpServer())
      .get('/api/admin/overview')
      .set('Cookie', userCookies)
      .expect(403);
  });

  it('GET /api/admin/overview as ADMIN → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/admin/overview')
      .set('Cookie', adminCookies)
      .expect(200);

    expect(res.body.users).toHaveProperty('total');
    expect(res.body.quizzes).toHaveProperty('total');
    expect(res.body.attempts).toHaveProperty('total');
  });

  it('GET /api/admin/users as ADMIN → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/admin/users')
      .set('Cookie', adminCookies)
      .expect(200);

    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('GET /api/admin/analytics/overview as ADMIN → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/admin/analytics/overview')
      .set('Cookie', adminCookies)
      .expect(200);

    expect(res.body).toHaveProperty('totalAttempts');
    expect(res.body).toHaveProperty('avgAccuracy');
  });

  it('GET /api/admin/analytics/categories as ADMIN → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/admin/analytics/categories')
      .set('Cookie', adminCookies)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/admin/analytics/retention as ADMIN → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/admin/analytics/retention')
      .set('Cookie', adminCookies)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/admin/analytics/critical-questions as ADMIN → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/admin/analytics/critical-questions')
      .set('Cookie', adminCookies)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });
});
