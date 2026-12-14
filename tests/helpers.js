const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

const resetDatabase = () =>
  prisma.$executeRawUnsafe('TRUNCATE TABLE votes, voters, candidates RESTART IDENTITY CASCADE');

const getToken = async () => {
  const res = await request(app)
    .post('/auth/login')
    .send({ username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD });
  return res.body.data.access_token;
};

/** Cliente autenticado: api.get('/voters'), api.post('/votes').send(...), etc. */
const authedClient = (token) => {
  const withAuth = (method) => (url) => request(app)[method](url).set('Authorization', `Bearer ${token}`);
  return { get: withAuth('get'), post: withAuth('post'), delete: withAuth('delete') };
};

module.exports = { app, prisma, request, resetDatabase, getToken, authedClient };
