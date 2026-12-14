import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';
import type { Prisma } from '../../generated/prisma/client';
import { toPrismaPagination } from '../../utils/pagination';
import type { CreateCandidateInput, ListCandidatesQuery } from './candidates.schema';

async function ensureIsNotVoter({ name, email }: CreateCandidateInput) {
  const where: Prisma.VoterWhereInput = email ? { email } : { name: { equals: name, mode: 'insensitive' } };
  const voter = await prisma.voter.findFirst({ where });

  if (voter) {
    throw AppError.conflict('CANDIDATE_IS_VOTER', 'Esta persona ya está registrada como votante');
  }
}

export async function create(data: CreateCandidateInput) {
  if (data.email) {
    const existing = await prisma.candidate.findUnique({ where: { email: data.email } });
    if (existing) {
      throw AppError.conflict('EMAIL_ALREADY_REGISTERED', 'Ya existe un candidato con ese email');
    }
  }

  await ensureIsNotVoter(data);

  return prisma.candidate.create({ data });
}

export async function list({ page, limit, name, party }: ListCandidatesQuery) {
  const where: Prisma.CandidateWhereInput = {
    ...(name && { name: { contains: name, mode: 'insensitive' } }),
    ...(party && { party: { contains: party, mode: 'insensitive' } }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.candidate.findMany({ where, orderBy: { id: 'asc' }, ...toPrismaPagination({ page, limit }) }),
    prisma.candidate.count({ where }),
  ]);

  return { items, total };
}

export async function getById(id: number) {
  const candidate = await prisma.candidate.findUnique({ where: { id } });
  if (!candidate) {
    throw AppError.notFound('CANDIDATE_NOT_FOUND', `No existe un candidato con id ${id}`);
  }
  return candidate;
}

export async function remove(id: number) {
  const candidate = await getById(id);

  if (candidate.votes > 0) {
    throw AppError.conflict('CANDIDATE_HAS_VOTES', 'No se puede eliminar un candidato que ya tiene votos');
  }

  await prisma.candidate.delete({ where: { id } });
}
