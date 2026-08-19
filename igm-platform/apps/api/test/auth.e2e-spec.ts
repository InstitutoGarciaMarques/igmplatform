import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  const testEmail = `e2e-${Date.now()}@institutogarciamarques.com`;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: 1 as any, defaultVersion: '1' });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/auth/register cria uma conta com sucesso', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ fullName: 'Teste E2E', email: testEmail, password: 'SenhaForte123' })
      .expect(201);

    expect(res.body).toHaveProperty('userId');
    expect(res.body.emailVerificationSent).toBe(true);
  });

  it('POST /api/v1/auth/register rejeita e-mail duplicado', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ fullName: 'Teste E2E', email: testEmail, password: 'SenhaForte123' })
      .expect(409);
  });

  it('POST /api/v1/auth/login com credenciais inválidas retorna 401 com mensagem genérica', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: testEmail, password: 'senha-errada' })
      .expect(401);

    expect(res.body.message).toBe('Credenciais inválidas.');
  });

  it('POST /api/v1/auth/login com credenciais corretas retorna access e refresh token', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: testEmail, password: 'SenhaForte123' })
      .expect(200);

    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
    expect(res.body.user.email).toBe(testEmail);
  });

  it('Rota protegida sem token retorna 401', async () => {
    await request(app.getHttpServer()).get('/api/v1/assessments/me/history').expect(401);
  });
});
