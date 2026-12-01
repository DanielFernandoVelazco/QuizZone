cat > /home/velazco-fernando/QuizZone/backend/src/main.ts << 'EOF'
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Prefijo global: todas las rutas quedan bajo /api
  app.setGlobalPrefix('api');

  // CORS para el frontend Next.js (localhost:3000 en dev)
  app.enableCors({
    origin: ['http://localhost:3000'],
    credentials: true,
  });

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`🚀 QuizPulse API escuchando en http://localhost:${port}/api`);
}
void bootstrap();
EOF

# Verificar contenido
cat /home/velazco-fernando/QuizZone/backend/src/main.ts
