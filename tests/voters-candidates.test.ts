import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { authedClient, getToken, prisma, resetDatabase } from './helpers';

let api: ReturnType<typeof authedClient>;

beforeAll(async () => {
  api = authedClient(await getToken());
});
beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('Votantes', () => {
  it('registra un votante con has_voted = false', async () => {
    const res = await api.post('/voters').send({ name: 'Ana Pérez', email: 'ANA@mail.com' });

    expect(res.status).toBe(201);
    expect(res.headers.location).toBe(`/voters/${res.body.data.id}`);
    expect(res.body.data).toMatchObject({ name: 'Ana Pérez', email: 'ana@mail.com', has_voted: false });
  });

  it('valida los campos obligatorios y rechaza campos no permitidos (400)', async () => {
    const res = await api.post('/voters').send({ name: '', email: 'no-es-email', has_voted: true });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d: { field?: string }) => d.field)).toEqual(expect.arrayContaining(['name', 'email']));
  });

  it('no permite emails duplicados (409)', async () => {
    await api.post('/voters').send({ name: 'Ana', email: 'ana@mail.com' });
    const res = await api.post('/voters').send({ name: 'Otra Ana', email: 'ana@mail.com' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_ALREADY_REGISTERED');
  });

  it('devuelve 404 si el votante no existe', async () => {
    const res = await api.get('/voters/999');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('VOTER_NOT_FOUND');
  });

  it('filtra y pagina la lista', async () => {
    for (const n of [1, 2, 3]) await api.post('/voters').send({ name: `Votante ${n}`, email: `v${n}@mail.com` });

    const res = await api.get('/voters?page=2&limit=2&name=votante');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta).toEqual({ page: 2, limit: 2, total: 3, total_pages: 2 });
  });

  it('elimina un votante que no ha votado (204)', async () => {
    const { body } = await api.post('/voters').send({ name: 'Ana', email: 'ana@mail.com' });

    expect((await api.delete(`/voters/${body.data.id}`)).status).toBe(204);
    expect((await api.get(`/voters/${body.data.id}`)).status).toBe(404);
  });
});

describe('Votante vs candidato', () => {
  it('no permite registrar como votante a un candidato (mismo email)', async () => {
    await api.post('/candidates').send({ name: 'Carlos', party: 'Azul', email: 'carlos@mail.com' });
    const res = await api.post('/voters').send({ name: 'Carlos', email: 'carlos@mail.com' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('VOTER_IS_CANDIDATE');
  });

  it('no permite registrar como candidato a un votante', async () => {
    await api.post('/voters').send({ name: 'Ana Pérez', email: 'ana@mail.com' });

    const byEmail = await api.post('/candidates').send({ name: 'Ana P.', email: 'ana@mail.com' });
    const byName = await api.post('/candidates').send({ name: 'ana pérez' });

    expect(byEmail.status).toBe(409);
    expect(byName.status).toBe(409);
    expect(byName.body.error.code).toBe('CANDIDATE_IS_VOTER');
  });
});

describe('Candidatos', () => {
  it('registra un candidato con votes = 0 y party opcional', async () => {
    const res = await api.post('/candidates').send({ name: 'Lucía' });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ name: 'Lucía', party: null, votes: 0 });
  });

  it('filtra por partido', async () => {
    await api.post('/candidates').send({ name: 'Carlos', party: 'Partido Azul' });
    await api.post('/candidates').send({ name: 'Diana', party: 'Partido Verde' });

    const res = await api.get('/candidates?party=verde');

    expect(res.body.data.map((c: { name: string }) => c.name)).toEqual(['Diana']);
  });
});
