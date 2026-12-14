// Expone el modelo con los nombres de campo del enunciado (snake_case).
const toVoterResponse = (voter) => ({
  id: voter.id,
  name: voter.name,
  email: voter.email,
  has_voted: voter.hasVoted,
  created_at: voter.createdAt,
});

module.exports = { toVoterResponse };
