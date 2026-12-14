import type { Request, Response } from 'express';
import { buildMeta } from '../../utils/pagination';
import { idParamSchema } from '../../utils/schemas';
import { toCandidateResponse } from './candidates.mapper';
import { createCandidateSchema, listCandidatesQuerySchema } from './candidates.schema';
import * as candidatesService from './candidates.service';

export async function create(req: Request, res: Response) {
  const data = createCandidateSchema.parse(req.body);
  const candidate = await candidatesService.create(data);
  res.status(201).location(`/candidates/${candidate.id}`).json({ data: toCandidateResponse(candidate) });
}

export async function list(req: Request, res: Response) {
  const query = listCandidatesQuerySchema.parse(req.query);
  const { items, total } = await candidatesService.list(query);
  res.json({ data: items.map(toCandidateResponse), meta: buildMeta(query, total) });
}

export async function getById(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const candidate = await candidatesService.getById(id);
  res.json({ data: toCandidateResponse(candidate) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await candidatesService.remove(id);
  res.status(204).end();
}
