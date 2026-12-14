const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const AppError = require('../../errors/AppError');

// Comparación en tiempo constante para no filtrar información por tiempos de respuesta.
const safeEqual = (a, b) => {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

/**
 * Autenticación básica de un usuario administrador definido por variables de entorno.
 * Devuelve un JWT firmado (HS256) para usar como "Authorization: Bearer <token>".
 */
const login = ({ username, password }) => {
  const validUser = safeEqual(username, env.ADMIN_USERNAME);
  const validPassword = safeEqual(password, env.ADMIN_PASSWORD);

  if (!validUser || !validPassword) {
    throw AppError.unauthorized('INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos');
  }

  const accessToken = jwt.sign({ role: 'admin' }, env.JWT_SECRET, {
    subject: username,
    expiresIn: env.JWT_EXPIRES_IN,
  });

  return { access_token: accessToken, token_type: 'Bearer', expires_in: env.JWT_EXPIRES_IN };
};

const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });

module.exports = { login, verifyToken };
