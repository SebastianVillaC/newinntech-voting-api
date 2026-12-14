import { afterAll, describe, expect, it } from 'vitest';
import { app, prisma, request } from './helpers';

afterAll(() => prisma.$disconnect());

describe('Autenticación JWT', () => {
  it('rechaza peticiones sin token (401)', async () => {
    const res = await request(app).get('/voters');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_REQUIRED');
  });

  it('rechaza un token inválido (401)', async () => {
    const res = await request(app).get('/voters').set('Authorization', 'Bearer token-falso');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });

  it('rechaza credenciales incorrectas (401)', async () => {
    const res = await request(app).post('/auth/login').send({ username: 'admin', password: 'incorrecta' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('entrega un token con credenciales válidas', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ token_type: 'Bearer' });
    expect(res.body.data.access_token).toEqual(expect.any(String));
  });
});
