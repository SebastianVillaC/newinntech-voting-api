const prisma = require('../../config/prisma');
const AppError = require('../../errors/AppError');
const { toPrismaPagination } = require('../../utils/pagination');

const voteInclude = {
  voter: { select: { id: true, name: true } },
  candidate: { select: { id: true, name: true, party: true } },
};

/**
 * Emite un voto en una sola transacción:
 * registra el voto, marca al votante (has_voted = true) e incrementa los votos del candidato.
 * Si algo falla, no se aplica ningún cambio.
 */
const cast = async ({ voter_id: voterId, candidate_id: candidateId }) =>
  prisma.$transaction(async (tx) => {
    const voter = await tx.voter.findUnique({ where: { id: voterId } });
    if (!voter) {
      throw AppError.notFound('VOTER_NOT_FOUND', `No existe un votante con id ${voterId}`);
    }

    const candidate = await tx.candidate.findUnique({ where: { id: candidateId } });
    if (!candidate) {
      throw AppError.notFound('CANDIDATE_NOT_FOUND', `No existe un candidato con id ${candidateId}`);
    }

    // Actualización condicionada: si dos peticiones llegan a la vez, solo una cambia has_voted.
    // Además, voter_id es UNIQUE en la tabla votes como segunda garantía.
    const { count } = await tx.voter.updateMany({
      where: { id: voterId, hasVoted: false },
      data: { hasVoted: true },
    });
    if (count === 0) {
      throw AppError.conflict('VOTER_ALREADY_VOTED', 'El votante ya emitió su voto');
    }

    await tx.candidate.update({
      where: { id: candidateId },
      data: { votes: { increment: 1 } },
    });

    return tx.vote.create({
      data: { voterId, candidateId },
      include: voteInclude,
    });
  });

const list = async ({ page, limit, candidate_id: candidateId }) => {
  const where = candidateId ? { candidateId } : {};

  const [items, total] = await prisma.$transaction([
    prisma.vote.findMany({
      where,
      include: voteInclude,
      orderBy: { id: 'asc' },
      ...toPrismaPagination({ page, limit }),
    }),
    prisma.vote.count({ where }),
  ]);

  return { items, total };
};

module.exports = { cast, list };
