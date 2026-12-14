const prisma = require('../../config/prisma');
const AppError = require('../../errors/AppError');
const { toPrismaPagination } = require('../../utils/pagination');

/**
 * Un candidato no puede estar registrado como votante.
 * Si trae email se compara por email; si no, por nombre (sin distinguir mayúsculas).
 */
const ensureIsNotVoter = async ({ name, email }) => {
  const where = email ? { email } : { name: { equals: name, mode: 'insensitive' } };
  const voter = await prisma.voter.findFirst({ where });

  if (voter) {
    throw AppError.conflict(
      'CANDIDATE_IS_VOTER',
      `La persona ya está registrada como votante (id ${voter.id}) y no puede ser candidato`,
    );
  }
};

const create = async ({ name, party, email }) => {
  if (email) {
    const existing = await prisma.candidate.findUnique({ where: { email } });
    if (existing) {
      throw AppError.conflict('EMAIL_ALREADY_REGISTERED', 'Ya existe un candidato con ese email');
    }
  }

  await ensureIsNotVoter({ name, email });

  return prisma.candidate.create({ data: { name, party, email } });
};

const list = async ({ page, limit, name, party }) => {
  const where = {
    ...(name && { name: { contains: name, mode: 'insensitive' } }),
    ...(party && { party: { contains: party, mode: 'insensitive' } }),
  };

  const [items, total] = await prisma.$transaction([
    prisma.candidate.findMany({ where, orderBy: { id: 'asc' }, ...toPrismaPagination({ page, limit }) }),
    prisma.candidate.count({ where }),
  ]);

  return { items, total };
};

const getById = async (id) => {
  const candidate = await prisma.candidate.findUnique({ where: { id } });
  if (!candidate) {
    throw AppError.notFound('CANDIDATE_NOT_FOUND', `No existe un candidato con id ${id}`);
  }
  return candidate;
};

const remove = async (id) => {
  const candidate = await getById(id);

  // Borrarlo eliminaría votos ya emitidos y alteraría las estadísticas.
  if (candidate.votes > 0) {
    throw AppError.conflict('CANDIDATE_HAS_VOTES', 'No se puede eliminar un candidato que ya recibió votos');
  }

  await prisma.candidate.delete({ where: { id } });
};

module.exports = { create, list, getById, remove };
