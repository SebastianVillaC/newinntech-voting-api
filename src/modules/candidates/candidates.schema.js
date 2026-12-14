const { z } = require('../../config/zod');
const { paginationShape } = require('../../utils/pagination');
const { nameField, emailField, bodySchema } = require('../../utils/schemas');

const createCandidateSchema = bodySchema({
  name: nameField,
  party: z
    .string()
    .trim()
    .max(120)
    .nullish()
    .transform((value) => value || null),
  // Opcional: permite comprobar que el candidato no esté registrado como votante.
  email: emailField.nullish().transform((value) => value || null),
});

const listCandidatesQuerySchema = z.object({
  ...paginationShape,
  name: z.string().trim().min(1).optional(),
  party: z.string().trim().min(1).optional(),
});

module.exports = { createCandidateSchema, listCandidatesQuerySchema };
