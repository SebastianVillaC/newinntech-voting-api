const prisma = require('../../config/prisma');
const AppError = require('../../errors/AppError');
const { toPrismaPagination } = require('../../utils/pagination');

/**
 * Una persona no puede ser votante y candidato a la vez.
 * Se identifica por email; si el candidato no tiene email, por nombre (sin distinguir mayúsculas).
 */
const ensureIsNotCandidate = async ({ name, email }) => {
  const candidate = await prisma.candidate.findFirst({
    where: {
      OR: [{ email }, { email: null, name: { equals: name, mode: 'insensitive' } }],
    },
  });

  if (candidate) {
    throw AppError.conflict(
      'VOTER_IS_CANDIDATE',
      `La persona ya está registrada como candidato (id ${candidate.id}) y no puede ser votante`,
    );
  }
};

const create = async ({ name, email }) => {
  const existing = await prisma.voter.findUnique({ where: { email } });
  if (existing) {
    throw AppError.conflict('EMAIL_ALREADY_REGISTERED', 'Ya existe un votante con ese email');
  }

  await ensureIsNotCandidate({ name, email });

  return prisma.voter.create({ data: { name, email } });
};

const list = async ({ page, limit, name, email, has_voted: hasVoted }) => {
  const where = {
    ...(name && { name: { contains: name, mode: 'insensitive' } }),
    ...(email && { email: { contains: email.toLowerCase() } }),
    ...(hasVoted !== undefined && { hasVoted }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.voter.findMany({ where, orderBy: { id: 'asc' }, ...toPrismaPagination({ page, limit }) }),
    prisma.voter.count({ where }),
  ]);

  return { items, total };
};

const getById = async (id) => {
  const voter = await prisma.voter.findUnique({ where: { id } });
  if (!voter) {
    throw AppError.notFound('VOTER_NOT_FOUND', `No existe un votante con id ${id}`);
  }
  return voter;
};

const remove = async (id) => {
  const voter = await getById(id);

  // Borrarlo dejaría un voto huérfano y alteraría las estadísticas.
  if (voter.hasVoted) {
    throw AppError.conflict('VOTER_HAS_VOTED', 'No se puede eliminar un votante que ya emitió su voto');
  }

  await prisma.voter.delete({ where: { id } });
};

module.exports = { create, list, getById, remove };
