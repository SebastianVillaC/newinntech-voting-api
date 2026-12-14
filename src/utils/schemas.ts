import { z } from '../config/zod';

export const MAX_INT = 2147483647;

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive().max(MAX_INT),
});

export const nameField = z
  .string({ error: 'El nombre es obligatorio' })
  .transform((value) => value.trim().replace(/\s+/g, ' '))
  .pipe(z.string().min(1, 'El nombre es obligatorio').max(120));

export const emailField = z
  .string({ error: 'El email es obligatorio' })
  .trim()
  .toLowerCase()
  .pipe(z.email('El email no es válido').max(255));

// Rechaza campos que el cliente no debe enviar, como has_voted o votes
export const bodySchema = <T extends z.ZodRawShape>(shape: T) =>
  z.strictObject(shape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys' ? `Campos no permitidos: ${issue.keys.join(', ')}` : undefined,
  });
