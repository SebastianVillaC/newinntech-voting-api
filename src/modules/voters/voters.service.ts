import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';
import type { Prisma } from '../../generated/prisma/client';
import { toPrismaPagination } from '../../utils/pagination';
import type { CreateVoterInput, ListVotersQuery } from './voters.schema';

// Un candidato sin email solo se puede identificar por su nombre
async function ensureIsNotCandidate({ name, email }: CreateVoterInput) {
  const candidate = await prisma.candidate.findFirst({
    where: {
      OR: [{ email }, { email: null, name: { equals: name, mode: 'insensitive' } }],
    },
  });

  if (candidate) {
    throw AppError.conflict('VOTER_IS_CANDIDATE', 'Esta persona ya está registrada como candidato');
  }
}

export async function create(data: CreateVoterInput) {
  const existing = await prisma.voter.findUnique({ where: { email: data.email } });
  if (existing) {
    throw AppError.conflict('EMAIL_ALREADY_REGISTERED', 'Ya existe un votante con ese email');
  }

  await ensureIsNotCandidate(data);

  return prisma.voter.create({ data });
}

export async function list({ page, limit, name, email, has_voted }: ListVotersQuery) {
  const where: Prisma.VoterWhereInput = {
    ...(name && { name: { contains: name, mode: 'insensitive' } }),
    ...(email && { email: { contains: email } }),
    ...(has_voted !== undefined && { hasVoted: has_voted }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.voter.findMany({ where, orderBy: { id: 'asc' }, ...toPrismaPagination({ page, limit }) }),
    prisma.voter.count({ where }),
  ]);

  return { items, total };
}

export async function getById(id: number) {
  const voter = await prisma.voter.findUnique({ where: { id } });
  if (!voter) {
    throw AppError.notFound('VOTER_NOT_FOUND', `No existe un votante con id ${id}`);
  }
  return voter;
}

export async function remove(id: number) {
  const voter = await getById(id);

  // Si ya votó, borrarlo cambiaría los resultados
  if (voter.hasVoted) {
    throw AppError.conflict('VOTER_HAS_VOTED', 'No se puede eliminar un votante que ya votó');
  }

  await prisma.voter.delete({ where: { id } });
}
