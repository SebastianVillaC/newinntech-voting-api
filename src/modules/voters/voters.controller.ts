import type { Request, Response } from 'express';
import { buildMeta } from '../../utils/pagination';
import { idParamSchema } from '../../utils/schemas';
import { toVoterResponse } from './voters.mapper';
import { createVoterSchema, listVotersQuerySchema } from './voters.schema';
import * as votersService from './voters.service';

export async function create(req: Request, res: Response) {
  const data = createVoterSchema.parse(req.body);
  const voter = await votersService.create(data);
  res.status(201).location(`/voters/${voter.id}`).json({ data: toVoterResponse(voter) });
}

export async function list(req: Request, res: Response) {
  const query = listVotersQuerySchema.parse(req.query);
  const { items, total } = await votersService.list(query);
  res.json({ data: items.map(toVoterResponse), meta: buildMeta(query, total) });
}

export async function getById(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const voter = await votersService.getById(id);
  res.json({ data: toVoterResponse(voter) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await votersService.remove(id);
  res.status(204).end();
}
