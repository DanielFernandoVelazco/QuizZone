import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { AppModule } from '../src/app.module';
import { cleanupE2EUsers, extractCookies } from './e2e-helpers';

describe('Auth (e2e)', () => {
  let app: INestApplication;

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
  });

  afterAll(async () => {
    await cleanupE2EUsers(app);
    await app.close();
  });

  // Token corto (base36, 6 chars) → username cabe en 20
  const token = Math.random().toString(36).slice(2, 8);
  const email = `e2e-auth-${token}@test.com`;
  const username = `e2e_auth_${token}`;   // 9 + 6 = 15 chars ✓
  const password = 'TestPass123';

  let cookies = '';

  it('POST /api/auth/register → 201 + Set-Cookie', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email, username, displayName: 'E2E Auth', password })
      .expect(201);

    expect(res.body.user.email).toBe(email);
    expect(res.body.user.role).toBe('USER');

    cookies = extractCookies(res);
    expect(cookies).toContain('access_token');
    expect(cookies).toContain('refresh_token');
  });

  it('POST /api/auth/register duplicate email → 409', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email,
        username: `other_${token}`,      // 6 + 6 = 12 chars ✓
        displayName: 'Other',
        password,
      })
      .expect(409);
  });

  it('POST /api/auth/login valid → 200 + Set-Cookie', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);

    expect(res.body.user.email).toBe(email);
    cookies = extractCookies(res);
  });

  it('POST /api/auth/login wrong password → 401', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: 'WrongPass123' })
      .expect(401);
  });

  it('GET /api/auth/me with cookie → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookies)
      .expect(200);

    expect(res.body.user.email).toBe(email);
  });

  it('GET /api/auth/me without cookie → 401', async () => {
    await request(app.getHttpServer())
      .get('/api/auth/me')
      .expect(401);
  });

  it('POST /api/auth/refresh → 200 + rotated cookies', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/refresh')
      .set('Cookie', cookies)
      .expect(200);

    const newCookies = extractCookies(res);
    expect(newCookies).toContain('access_token');
    cookies = newCookies;
  });

  it('POST /api/auth/logout → 204', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Cookie', cookies)
      .expect(204);
  });

  it('GET /api/auth/me after logout → 401', async () => {
    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookies)
      .expect(401);
  });
});