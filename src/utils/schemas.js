const { z } = require('../config/zod');

const MAX_INT = 2147483647;

const idParamSchema = z.object({
  id: z.coerce.number().int().positive().max(MAX_INT),
});

// Recorta y colapsa espacios internos: "  Ana   María " -> "Ana María".
const nameField = z
  .string({ error: 'El nombre es obligatorio' })
  .transform((value) => value.trim().replace(/\s+/g, ' '))
  .pipe(z.string().min(1, 'El nombre es obligatorio').max(120));

const emailField = z
  .string({ error: 'El email es obligatorio' })
  .trim()
  .toLowerCase()
  .pipe(z.email('El email no es válido').max(255));

// Objeto estricto: rechaza campos no permitidos (p. ej. has_voted o votes enviados por el cliente).
const bodySchema = (shape) =>
  z.strictObject(shape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys' ? `Campos no permitidos: ${issue.keys.join(', ')}` : undefined,
  });

module.exports = { MAX_INT, idParamSchema, nameField, emailField, bodySchema };
