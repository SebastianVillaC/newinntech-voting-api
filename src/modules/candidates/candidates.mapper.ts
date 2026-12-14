import type { Candidate } from '../../generated/prisma/client';

export const toCandidateResponse = (candidate: Candidate) => ({
  id: candidate.id,
  name: candidate.name,
  party: candidate.party,
  email: candidate.email,
  votes: candidate.votes,
  created_at: candidate.createdAt,
});
