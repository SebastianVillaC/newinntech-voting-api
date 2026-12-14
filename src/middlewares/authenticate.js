const AppError = require('../errors/AppError');
const { verifyToken } = require('../modules/auth/auth.service');

/** Exige un JWT válido en el header Authorization: Bearer <token>. */
const authenticate = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw AppError.unauthorized('TOKEN_REQUIRED', 'Se requiere un token de acceso (Authorization: Bearer <token>)');
  }

  try {
    req.user = verifyToken(token);
  } catch {
    throw AppError.unauthorized('INVALID_TOKEN', 'El token es inválido o ha expirado');
  }

  next();
};

module.exports = authenticate;
