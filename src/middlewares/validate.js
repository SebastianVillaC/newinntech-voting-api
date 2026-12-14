const AppError = require('../errors/AppError');

/**
 * Valida params, query y body con esquemas de Zod.
 * Los datos ya validados y transformados quedan en req.validated.
 */
const validate = (schemas) => (req, res, next) => {
  req.validated = {};

  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;

    const result = schemas[key].safeParse(req[key] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || key,
        message: issue.message,
      }));
      throw AppError.badRequest('VALIDATION_ERROR', 'Los datos enviados no son válidos', details);
    }
    req.validated[key] = result.data;
  }

  next();
};

module.exports = validate;
