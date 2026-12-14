const toVoteResponse = (vote) => ({
  id: vote.id,
  voter_id: vote.voterId,
  candidate_id: vote.candidateId,
  created_at: vote.createdAt,
  ...(vote.voter && { voter: { id: vote.voter.id, name: vote.voter.name } }),
  ...(vote.candidate && {
    candidate: { id: vote.candidate.id, name: vote.candidate.name, party: vote.candidate.party },
  }),
});

module.exports = { toVoteResponse };
