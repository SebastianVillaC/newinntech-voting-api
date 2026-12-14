const { z } = require('../../config/zod');
const { paginationShape } = require('../../utils/pagination');
const { nameField, emailField, bodySchema } = require('../../utils/schemas');

const createVoterSchema = bodySchema({
  name: nameField,
  email: emailField,
});

const listVotersQuerySchema = z.object({
  ...paginationShape,
  name: z.string().trim().min(1).optional(),
  email: z.string().trim().min(1).optional(),
  has_voted: z.stringbool().optional(),
});

module.exports = { createVoterSchema, listVotersQuerySchema };
