import { z } from '../../config/zod';
import { paginationShape } from '../../utils/pagination';
import { bodySchema, MAX_INT } from '../../utils/schemas';

const idField = (field: string) =>
  z
    .number({ error: `${field} es obligatorio y debe ser un número entero` })
    .int(`${field} debe ser un número entero`)
    .positive(`${field} debe ser mayor que 0`)
    .max(MAX_INT);

export const castVoteSchema = bodySchema({
  voter_id: idField('voter_id'),
  candidate_id: idField('candidate_id'),
});

export const listVotesQuerySchema = z.object({
  ...paginationShape,
  candidate_id: z.coerce.number().int().positive().max(MAX_INT).optional(),
});

export type CastVoteInput = z.infer<typeof castVoteSchema>;
export type ListVotesQuery = z.infer<typeof listVotesQuerySchema>;
