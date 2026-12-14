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

const roundPercentage = (part, total) => (total === 0 ? 0 : Math.round((part / total) * 10000) / 100);

/**
 * Estadísticas de la votación: votos y porcentaje por candidato, y participación.
 * Los totales por candidato se calculan desde la tabla votes (fuente de verdad).
 */
const statistics = async () => {
  const [candidates, votesByCandidate, totalVoters, votersWhoVoted] = await prisma.$transaction([
    prisma.candidate.findMany({ select: { id: true, name: true, party: true } }),
    prisma.vote.groupBy({ by: ['candidateId'], _count: { _all: true }, orderBy: { candidateId: 'asc' } }),
    prisma.voter.count(),
    prisma.voter.count({ where: { hasVoted: true } }),
  ]);

  const countByCandidate = new Map(votesByCandidate.map((row) => [row.candidateId, row._count._all]));
  const totalVotes = votesByCandidate.reduce((sum, row) => sum + row._count._all, 0);

  const results = candidates
    .map((candidate) => {
      const votes = countByCandidate.get(candidate.id) ?? 0;
      return {
        candidate_id: candidate.id,
        name: candidate.name,
        party: candidate.party,
        votes,
        percentage: roundPercentage(votes, totalVotes),
      };
    })
    .sort((a, b) => b.votes - a.votes || a.candidate_id - b.candidate_id);

  return {
    total_votes: totalVotes,
    total_voters: totalVoters,
    voters_who_voted: votersWhoVoted,
    participation_percentage: roundPercentage(votersWhoVoted, totalVoters),
    candidates: results,
  };
};

module.exports = { cast, list, statistics };
