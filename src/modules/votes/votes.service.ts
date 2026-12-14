import { prisma } from '../../config/prisma';
import { AppError } from '../../errors/AppError';
import { toPrismaPagination } from '../../utils/pagination';
import { voteInclude } from './votes.mapper';
import type { CastVoteInput, ListVotesQuery } from './votes.schema';

// Todo el voto va en una transacción: si algo falla no queda nada a medias
export async function cast({ voter_id: voterId, candidate_id: candidateId }: CastVoteInput) {
  return prisma.$transaction(async (tx) => {
    const voter = await tx.voter.findUnique({ where: { id: voterId } });
    if (!voter) {
      throw AppError.notFound('VOTER_NOT_FOUND', `No existe un votante con id ${voterId}`);
    }

    const candidate = await tx.candidate.findUnique({ where: { id: candidateId } });
    if (!candidate) {
      throw AppError.notFound('CANDIDATE_NOT_FOUND', `No existe un candidato con id ${candidateId}`);
    }

    // Solo actualiza si aún no ha votado, así dos peticiones simultáneas no cuentan doble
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
}

export async function list({ page, limit, candidate_id }: ListVotesQuery) {
  const where = candidate_id ? { candidateId: candidate_id } : {};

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
}

const percentage = (part: number, total: number) =>
  total === 0 ? 0 : Math.round((part / total) * 10000) / 100;

export async function statistics() {
  const [candidates, votesByCandidate, totalVoters, votersWhoVoted] = await prisma.$transaction([
    prisma.candidate.findMany({ select: { id: true, name: true, party: true } }),
    prisma.vote.groupBy({ by: ['candidateId'], _count: { _all: true }, orderBy: { candidateId: 'asc' } }),
    prisma.voter.count(),
    prisma.voter.count({ where: { hasVoted: true } }),
  ]);

  const votesMap = new Map(votesByCandidate.map((row) => [row.candidateId, row._count._all]));
  const totalVotes = [...votesMap.values()].reduce((sum, votes) => sum + votes, 0);

  const results = candidates
    .map((candidate) => {
      const votes = votesMap.get(candidate.id) ?? 0;
      return {
        candidate_id: candidate.id,
        name: candidate.name,
        party: candidate.party,
        votes,
        percentage: percentage(votes, totalVotes),
      };
    })
    .sort((a, b) => b.votes - a.votes || a.candidate_id - b.candidate_id);

  return {
    total_votes: totalVotes,
    total_voters: totalVoters,
    voters_who_voted: votersWhoVoted,
    participation_percentage: percentage(votersWhoVoted, totalVoters),
    candidates: results,
  };
}
