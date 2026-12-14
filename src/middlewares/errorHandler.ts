import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { Prisma } from '../generated/prisma/client';
import { AppError } from '../errors/AppError';

type ErrorDetail = { field?: string; message: string };

function send(res: Response, status: number, code: string, message: string, details?: ErrorDetail[]) {
  res.status(status).json({ error: { code, message, ...(details && { details }) } });
}

const isJsonSyntaxError = (err: unknown) =>
  typeof err === 'object' && err !== null && 'type' in err && err.type === 'entity.parse.failed';

// Express necesita los 4 parámetros para tratarlo como manejador de errores
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return send(res, err.status, err.code, err.message);
  }

  if (err instanceof z.ZodError) {
    const details = err.issues.map((issue) => ({
      ...(issue.path.length > 0 && { field: issue.path.join('.') }),
      message: issue.message,
    }));
    return send(res, 400, 'VALIDATION_ERROR', 'Los datos enviados no son válidos', details);
  }

  if (isJsonSyntaxError(err)) {
    return send(res, 400, 'INVALID_JSON', 'El cuerpo de la petición no es un JSON válido');
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return send(res, 409, 'DUPLICATE_VALUE', 'Ya existe un registro con ese valor');
    if (err.code === 'P2003') return send(res, 409, 'RELATION_CONSTRAINT', 'El registro está relacionado con otros datos');
    if (err.code === 'P2025') return send(res, 404, 'RESOURCE_NOT_FOUND', 'El recurso no existe');
  }

  console.error(err);
  return send(res, 500, 'INTERNAL_ERROR', 'Ocurrió un error inesperado');
}
