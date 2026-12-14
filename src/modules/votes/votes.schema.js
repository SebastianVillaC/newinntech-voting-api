const { z } = require('../../config/zod');
const { paginationShape } = require('../../utils/pagination');
const { MAX_INT, bodySchema } = require('../../utils/schemas');

const idField = (field) =>
  z
    .number({ error: `${field} es obligatorio y debe ser un número entero` })
    .int(`${field} debe ser un número entero`)
    .positive(`${field} debe ser mayor que 0`)
    .max(MAX_INT);

const castVoteSchema = bodySchema({
  voter_id: idField('voter_id'),
  candidate_id: idField('candidate_id'),
});

const listVotesQuerySchema = z.object({
  ...paginationShape,
  candidate_id: z.coerce.number().int().positive().max(MAX_INT).optional(),
});

module.exports = { castVoteSchema, listVotesQuerySchema };
