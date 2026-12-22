import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import * as cookieParser from 'cookie-parser';
import { AppModule } from '../src/app.module';

describe('Public endpoints (e2e)', () => {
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
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/categories → 200 with 8 categories from seed', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/categories')
      .expect(200);

    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(8);
    expect(res.body.meta).toHaveProperty('total');
  });

  it('GET /api/quizzes → 200 with 6 published quizzes', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/quizzes')
      .expect(200);

    expect(res.body.data.length).toBeGreaterThanOrEqual(6);
    expect(res.body.meta).toHaveProperty('total');
  });

  it('GET /api/quizzes/es-modern-js → 200 with quiz details', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/quizzes/es-modern-js')
      .expect(200);

    expect(res.body.slug).toBe('es-modern-js');
    expect(res.body.title).toBeTruthy();
    expect(res.body.category).toBeTruthy();
  });

  it('GET /api/quizzes/noexiste → 404', async () => {
    await request(app.getHttpServer())
      .get('/api/quizzes/noexiste')
      .expect(404);
  });

  it('GET /api/categories/tecnologia → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/categories/tecnologia')
      .expect(200);

    expect(res.body.slug).toBe('tecnologia');
  });

  it('GET /api/ranking → 200 with pagination meta', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/ranking')
      .expect(200);

    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.meta).toHaveProperty('page');
  });

  it('GET /api/admin/overview without auth → 401', async () => {
    await request(app.getHttpServer())
      .get('/api/admin/overview')
      .expect(401);
  });
});
