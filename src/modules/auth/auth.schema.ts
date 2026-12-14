import { z } from '../../config/zod';
import { bodySchema } from '../../utils/schemas';

export const loginSchema = bodySchema({
  username: z.string({ error: 'username es obligatorio' }).min(1, 'username es obligatorio'),
  password: z.string({ error: 'password es obligatorio' }).min(1, 'password es obligatorio'),
});

export type LoginInput = z.infer<typeof loginSchema>;
