const AppError = require('../errors/AppError');

const notFound = (req, res, next) => {
  next(AppError.notFound('ROUTE_NOT_FOUND', `La ruta ${req.method} ${req.originalUrl} no existe`));
};

module.exports = notFound;
