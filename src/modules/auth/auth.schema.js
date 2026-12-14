const { z } = require('../../config/zod');
const { bodySchema } = require('../../utils/schemas');

const loginSchema = bodySchema({
  username: z.string({ error: 'username es obligatorio' }).min(1, 'username es obligatorio'),
  password: z.string({ error: 'password es obligatorio' }).min(1, 'password es obligatorio'),
});

module.exports = { loginSchema };
