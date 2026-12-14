import { createHash, timingSafeEqual } from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../errors/AppError';
import type { LoginInput } from './auth.schema';

// Se comparan los hashes para que el tiempo de respuesta no revele nada de la contraseña
const safeEqual = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export function login({ username, password }: LoginInput) {
  const validUser = safeEqual(username, env.ADMIN_USERNAME);
  const validPassword = safeEqual(password, env.ADMIN_PASSWORD);

  if (!validUser || !validPassword) {
    throw AppError.unauthorized('INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos');
  }

  const accessToken = jwt.sign({ role: 'admin' }, env.JWT_SECRET, {
    subject: username,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });

  return { access_token: accessToken, token_type: 'Bearer', expires_in: env.JWT_EXPIRES_IN };
}

export const verifyToken = (token: string) => jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
