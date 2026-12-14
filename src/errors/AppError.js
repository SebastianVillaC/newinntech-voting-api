class AppError extends Error {
  /**
   * @param {number} status Código HTTP.
   * @param {string} code Código de error legible por máquinas (p. ej. VOTER_NOT_FOUND).
   * @param {string} message Mensaje para el cliente.
   * @param {Array} [details] Detalle opcional (p. ej. errores de validación por campo).
   */
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(code, message, details) {
    return new AppError(400, code, message, details);
  }

  static unauthorized(code, message) {
    return new AppError(401, code, message);
  }

  static notFound(code, message) {
    return new AppError(404, code, message);
  }

  static conflict(code, message) {
    return new AppError(409, code, message);
  }
}

module.exports = AppError;
