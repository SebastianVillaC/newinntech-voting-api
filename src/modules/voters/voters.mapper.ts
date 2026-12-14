import type { Voter } from '../../generated/prisma/client';

export const toVoterResponse = (voter: Voter) => ({
  id: voter.id,
  name: voter.name,
  email: voter.email,
  has_voted: voter.hasVoted,
  created_at: voter.createdAt,
});
