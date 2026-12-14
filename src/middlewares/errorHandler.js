const { Prisma } = require('@prisma/client');
const AppError = require('../errors/AppError');

const send = (res, status, code, message, details) => {
  const error = { code, message };
  if (details) error.details = details;
  res.status(status).json({ error });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return send(res, err.status, err.code, err.message, err.details);
  }

  // JSON mal formado en el body.
  if (err.type === 'entity.parse.failed') {
    return send(res, 400, 'INVALID_JSON', 'El cuerpo de la petición no es un JSON válido');
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        return send(res, 409, 'DUPLICATE_VALUE', 'Ya existe un registro con ese valor único');
      case 'P2003':
        return send(res, 409, 'RELATION_CONSTRAINT', 'La operación viola una relación entre registros');
      case 'P2025':
        return send(res, 404, 'RESOURCE_NOT_FOUND', 'El recurso solicitado no existe');
      default:
        break;
    }
  }

  console.error(err);
  return send(res, 500, 'INTERNAL_ERROR', 'Ocurrió un error inesperado');
};

module.exports = errorHandler;
