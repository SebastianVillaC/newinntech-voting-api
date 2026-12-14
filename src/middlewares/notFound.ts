import type { Request } from 'express';
import { AppError } from '../errors/AppError';

export function notFound(req: Request) {
  throw AppError.notFound('ROUTE_NOT_FOUND', `La ruta ${req.method} ${req.originalUrl} no existe`);
}
