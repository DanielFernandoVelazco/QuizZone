import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { cleanupE2EUsers, registerAndLogin } from './e2e-helpers';
import { describe } from 'node:test';

describe('Attempts — gameplay flow (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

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
    prisma = app.get(PrismaService);
    await cleanupE2EUsers(app);
  });

  afterAll(async () => {
    await cleanupE2EUsers(app);
    await app.close();
  });

  it('should complete full gameplay flow: start → answer all → result', async () => {
    const { cookies } = await registerAndLogin(app, 'gameplay');

    // 1) Start attempt
    const startRes = await request(app.getHttpServer())
      .post('/api/attempts')
      .set('Cookie', cookies)
      .send({ quizSlug: 'es-modern-js' })
      .expect(201);

    const attemptId = startRes.body.attemptId;
    expect(attemptId).toBeTruthy();
    expect(startRes.body.currentQuestion).toBeTruthy();
    expect(startRes.body.quiz.totalQuestions).toBeGreaterThan(0);

    let currentQuestion = startRes.body.currentQuestion;
    let finished = false;
    let lastResult: any = null;

    // 2) Answer all questions correctly
    while (!finished) {
      const correctOption = await prisma.questionOption.findFirst({
        where: { questionId: currentQuestion.id, isCorrect: true },
        select: { id: true },
      });

      expect(correctOption).toBeTruthy();

      const answerRes = await request(app.getHttpServer())
        .post(`/api/attempts/${attemptId}/answer`)
        .set('Cookie', cookies)
        .send({
          questionId: currentQuestion.id,
          optionId: correctOption!.id,
          reactionTimeMs: 2000,
        })
        .expect(200);

      expect(answerRes.body.isCorrect).toBe(true);

      if (answerRes.body.finished) {
        finished = true;
        lastResult = answerRes.body.result;
      } else {
        currentQuestion = answerRes.body.nextQuestion;
        expect(currentQuestion).toBeTruthy();
      }
    }

    // 3) Verify final result
    expect(lastResult).toBeTruthy();
    expect(lastResult.accuracy).toBe(100);
    expect(lastResult.isVictory).toBe(true);
    expect(lastResult.xpEarned).toBeGreaterThan(0);
    expect(lastResult.rank).toBe('S+');

    // 4) Fetch result endpoint
    const resultRes = await request(app.getHttpServer())
      .get(`/api/attempts/${attemptId}/result`)
      .set('Cookie', cookies)
      .expect(200);

    expect(resultRes.body.accuracy).toBe(100);
    expect(resultRes.body.isVictory).toBe(true);

    // 5) Fetch review endpoint
    const reviewRes = await request(app.getHttpServer())
      .get(`/api/attempts/${attemptId}/review`)
      .set('Cookie', cookies)
      .expect(200);

    expect(reviewRes.body.questions.length).toBeGreaterThan(0);
    expect(reviewRes.body.questions[0].isCorrect).toBe(true);
  });

  it('GET /api/attempts/:id without auth → 401', async () => {
    await request(app.getHttpServer())
      .get('/api/attempts/nonexistent')
      .expect(401);
  });

  it('GET /api/attempts/:id with invalid id → 404', async () => {
    const { cookies } = await registerAndLogin(app, 'invalid');

    await request(app.getHttpServer())
      .get('/api/attempts/nonexistent-id-xyz')
      .set('Cookie', cookies)
      .expect(404);
  });
});
