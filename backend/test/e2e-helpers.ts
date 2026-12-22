import * as request from 'supertest';
import * as bcrypt from 'bcryptjs';
import { INestApplication } from '@nestjs/common';
import { PrismaService } from '../src/prisma/prisma.service';

export function extractCookies(res: request.Response): string {
  const setCookie = res.headers['set-cookie'];
  if (!setCookie) return '';
  return Array.isArray(setCookie) ? setCookie.join('; ') : setCookie;
}

export async function registerAndLogin(
  app: INestApplication,
  suffix: string,
): Promise<{ cookies: string; userId: string; email: string }> {
  const email = `e2e-${suffix}-${Date.now()}@test.com`;
  const username = `e2e_${suffix}_${Date.now()}`;

  const res = await request(app.getHttpServer())
    .post('/api/auth/register')
    .send({
      email,
      username,
      displayName: `E2E ${suffix}`,
      password: 'TestPass123',
    })
    .expect(201);

  return {
    cookies: extractCookies(res),
    userId: res.body.user.id,
    email,
  };
}

export async function createAdminAndLogin(
  app: INestApplication,
  email = 'e2e-admin@test.com',
): Promise<{ cookies: string; userId: string }> {
  const prisma = app.get(PrismaService);

  await prisma.user.deleteMany({ where: { email } });

  const user = await prisma.user.create({
    data: {
      email,
      username: `e2e_admin_${Date.now()}`,
      displayName: 'E2E Admin',
      passwordHash: await bcrypt.hash('AdminPass123', 12),
      role: 'ADMIN',
    },
  });

  const res = await request(app.getHttpServer())
    .post('/api/auth/login')
    .send({ email, password: 'AdminPass123' })
    .expect(200);

  return {
    cookies: extractCookies(res),
    userId: user.id,
  };
}

export async function cleanupE2EUsers(app: INestApplication): Promise<void> {
  const prisma = app.get(PrismaService);
  await prisma.user.deleteMany({
    where: { email: { startsWith: 'e2e-' } },
  });
}
