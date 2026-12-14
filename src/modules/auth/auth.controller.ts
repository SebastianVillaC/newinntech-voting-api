import type { Request, Response } from 'express';
import { loginSchema } from './auth.schema';
import * as authService from './auth.service';

export function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  res.json({ data: authService.login(data) });
}
