import type { Prisma } from '../../generated/prisma/client';

export const voteInclude = {
  voter: { select: { id: true, name: true } },
  candidate: { select: { id: true, name: true, party: true } },
} satisfies Prisma.VoteInclude;

type VoteWithRelations = Prisma.VoteGetPayload<{ include: typeof voteInclude }>;

export const toVoteResponse = (vote: VoteWithRelations) => ({
  id: vote.id,
  voter_id: vote.voterId,
  candidate_id: vote.candidateId,
  created_at: vote.createdAt,
  voter: vote.voter,
  candidate: vote.candidate,
});
