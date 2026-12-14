import { z } from '../../config/zod';
import { paginationShape } from '../../utils/pagination';
import { bodySchema, emailField, nameField } from '../../utils/schemas';

export const createVoterSchema = bodySchema({
  name: nameField,
  email: emailField,
});

export const listVotersQuerySchema = z.object({
  ...paginationShape,
  name: z.string().trim().min(1).optional(),
  email: z.string().trim().toLowerCase().min(1).optional(),
  has_voted: z.stringbool().optional(),
});

export type CreateVoterInput = z.infer<typeof createVoterSchema>;
export type ListVotersQuery = z.infer<typeof listVotersQuerySchema>;
