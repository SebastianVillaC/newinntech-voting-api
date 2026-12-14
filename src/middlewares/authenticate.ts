import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError';
import { verifyToken } from '../modules/auth/auth.service';

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw AppError.unauthorized('TOKEN_REQUIRED', 'Se requiere un token de acceso');
  }

  try {
    res.locals.user = verifyToken(token);
  } catch {
    throw AppError.unauthorized('INVALID_TOKEN', 'El token es inválido o expiró');
  }

  next();
}
