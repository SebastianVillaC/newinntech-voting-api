const { z } = require('zod');

// Mensajes de validación de Zod en español.
z.config(z.locales.es());

module.exports = { z };
