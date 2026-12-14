import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { authedClient, getToken, prisma, resetDatabase } from './helpers';

let api: ReturnType<typeof authedClient>;
type Item = { id: number };
let voters: Item[];
let candidates: Item[];

beforeAll(async () => {
  api = authedClient(await getToken());
});

beforeEach(async () => {
  await resetDatabase();
  voters = [];
  candidates = [];
  for (const n of [1, 2, 3, 4]) {
    voters.push((await api.post('/voters').send({ name: `Votante ${n}`, email: `v${n}@mail.com` })).body.data);
  }
  for (const name of ['Carlos', 'Diana', 'Elena']) {
    candidates.push((await api.post('/candidates').send({ name, party: `Partido ${name}` })).body.data);
  }
});

afterAll(() => prisma.$disconnect());

const vote = (voter: Item, candidate: Item) => api.post('/votes').send({ voter_id: voter.id, candidate_id: candidate.id });

describe('POST /votes', () => {
  it('registra el voto, marca has_voted e incrementa los votos del candidato', async () => {
    const res = await vote(voters[0], candidates[0]);

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ voter_id: voters[0].id, candidate_id: candidates[0].id });
    expect((await api.get(`/voters/${voters[0].id}`)).body.data.has_voted).toBe(true);
    expect((await api.get(`/candidates/${candidates[0].id}`)).body.data.votes).toBe(1);
  });

  it('impide que un votante vote dos veces (409)', async () => {
    await vote(voters[0], candidates[0]);
    const res = await vote(voters[0], candidates[1]);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('VOTER_ALREADY_VOTED');
    expect((await api.get(`/candidates/${candidates[1].id}`)).body.data.votes).toBe(0);
  });

  it('solo cuenta un voto si llegan varias peticiones simultáneas del mismo votante', async () => {
    const results = await Promise.all(candidates.map((candidate) => vote(voters[0], candidate)));

    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(await prisma.vote.count()).toBe(1);
    const stats = (await api.get('/votes/statistics')).body.data;
    expect(stats.total_votes).toBe(1);
  });

  it('valida que el candidato exista (404) sin marcar al votante', async () => {
    const res = await api.post('/votes').send({ voter_id: voters[0].id, candidate_id: 999 });

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('CANDIDATE_NOT_FOUND');
    expect((await api.get(`/voters/${voters[0].id}`)).body.data.has_voted).toBe(false);
  });

  it('valida que el votante exista (404)', async () => {
    const res = await api.post('/votes').send({ voter_id: 999, candidate_id: candidates[0].id });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('VOTER_NOT_FOUND');
  });

  it('valida el cuerpo de la petición (400)', async () => {
    const res = await api.post('/votes').send({ voter_id: 'uno' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('Eliminación con votos', () => {
  it('no permite eliminar un votante que ya votó ni un candidato con votos (409)', async () => {
    await vote(voters[0], candidates[0]);

    expect((await api.delete(`/voters/${voters[0].id}`)).status).toBe(409);
    expect((await api.delete(`/candidates/${candidates[0].id}`)).status).toBe(409);
  });
});

describe('GET /votes y /votes/statistics', () => {
  it('lista los votos con votante y candidato', async () => {
    await vote(voters[0], candidates[0]);
    const res = await api.get('/votes');

    expect(res.status).toBe(200);
    expect(res.body.data[0]).toMatchObject({
      voter: { id: voters[0].id },
      candidate: { id: candidates[0].id, name: 'Carlos' },
    });
    expect(res.body.meta.total).toBe(1);
  });

  it('calcula totales y porcentajes por candidato', async () => {
    await vote(voters[0], candidates[0]);
    await vote(voters[1], candidates[0]);
    await vote(voters[2], candidates[1]);

    const { body } = await api.get('/votes/statistics');

    expect(body.data).toMatchObject({
      total_votes: 3,
      total_voters: 4,
      voters_who_voted: 3,
      participation_percentage: 75,
    });
    expect(body.data.candidates).toEqual([
      expect.objectContaining({ name: 'Carlos', votes: 2, percentage: 66.67 }),
      expect.objectContaining({ name: 'Diana', votes: 1, percentage: 33.33 }),
      expect.objectContaining({ name: 'Elena', votes: 0, percentage: 0 }),
    ]);
  });

  it('devuelve porcentajes en 0 cuando aún no hay votos', async () => {
    const { body } = await api.get('/votes/statistics');

    expect(body.data.total_votes).toBe(0);
    expect(body.data.participation_percentage).toBe(0);
    expect(body.data.candidates.every((c: { percentage: number }) => c.percentage === 0)).toBe(true);
  });
});
