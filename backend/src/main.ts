import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // -------- Swagger --------
  const config = new DocumentBuilder()
    .setTitle('QuizZone API')
    .setDescription(
      [
        'API REST de **QuizZone** — plataforma de quizzes gamificados.',
        '',
        '### Autenticación',
        'Usa cookies `HttpOnly`: `access_token` (15m) y `refresh_token` (30d).',
        '',
        '**Para probar en Swagger UI:**',
        '1. Ejecuta `POST /api/auth/login` (o `POST /api/auth/register`).',
        '2. Las cookies quedan en el navegador y se envían automáticamente en las siguientes peticiones (misma origin).',
        '3. Ya puedes invocar cualquier endpoint protegido sin configurar el botón *Authorize*.',
      ].join('\n'),
    )
    .setVersion('1.0.0')
    .addCookieAuth('access_token')
    .addTag('Auth', 'Autenticación, registro y sesiones')
    .addTag('Attempts', 'Gameplay: inicio, respuestas, finalización y revisión')
    .addTag('Quizzes', 'Quizzes: catálogo público y administración')
    .addTag('Questions', 'Banco de preguntas (admin/creator)')
    .addTag('Categories', 'Categorías de quizzes')
    .addTag('Ranking', 'Rankings globales y por categoría')
    .addTag('Stats', 'Estadísticas y KPIs del usuario autenticado')
    .addTag('Users', 'Perfiles públicos/privados y sesiones')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
    customSiteTitle: 'QuizZone API Docs',
  });
  // -------------------------

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  // eslint-disable-next-line no-console
  console.log(`🚀 API:     http://localhost:${port}/api`);
  // eslint-disable-next-line no-console
  console.log(`📖 Swagger: http://localhost:${port}/api/docs`);
}

bootstrap();