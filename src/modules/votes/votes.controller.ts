import type { Request, Response } from 'express';
import { buildMeta } from '../../utils/pagination';
import { toVoteResponse } from './votes.mapper';
import { castVoteSchema, listVotesQuerySchema } from './votes.schema';
import * as votesService from './votes.service';

export async function cast(req: Request, res: Response) {
  const data = castVoteSchema.parse(req.body);
  const vote = await votesService.cast(data);
  res.status(201).json({ data: toVoteResponse(vote) });
}

export async function list(req: Request, res: Response) {
  const query = listVotesQuerySchema.parse(req.query);
  const { items, total } = await votesService.list(query);
  res.json({ data: items.map(toVoteResponse), meta: buildMeta(query, total) });
}

export async function statistics(_req: Request, res: Response) {
  res.json({ data: await votesService.statistics() });
}
