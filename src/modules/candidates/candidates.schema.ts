import { z } from '../../config/zod';
import { paginationShape } from '../../utils/pagination';
import { bodySchema, emailField, nameField } from '../../utils/schemas';

export const createCandidateSchema = bodySchema({
  name: nameField,
  party: z
    .string()
    .trim()
    .max(120)
    .nullish()
    .transform((value) => value || null),
  // Opcional, sirve para comprobar que no esté registrado como votante
  email: emailField.nullish().transform((value) => value || null),
});

export const listCandidatesQuerySchema = z.object({
  ...paginationShape,
  name: z.string().trim().min(1).optional(),
  party: z.string().trim().min(1).optional(),
});

export type CreateCandidateInput = z.infer<typeof createCandidateSchema>;
export type ListCandidatesQuery = z.infer<typeof listCandidatesQuerySchema>;
