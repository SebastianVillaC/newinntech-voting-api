import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';

export { app, prisma, request };

export const resetDatabase = () =>
  prisma.$executeRawUnsafe('TRUNCATE TABLE votes, voters, candidates RESTART IDENTITY CASCADE');

export async function getToken() {
  const res = await request(app)
    .post('/auth/login')
    .send({ username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD });
  return res.body.data.access_token as string;
}

// Cliente que ya envía el token en cada petición
export function authedClient(token: string) {
  const withAuth = (method: 'get' | 'post' | 'delete') => (url: string) =>
    request(app)[method](url).set('Authorization', `Bearer ${token}`);

  return { get: withAuth('get'), post: withAuth('post'), delete: withAuth('delete') };
}
