const votesService = require('./votes.service');
const { toVoteResponse } = require('./votes.mapper');
const { buildMeta } = require('../../utils/pagination');

const cast = async (req, res) => {
  const vote = await votesService.cast(req.validated.body);
  res.status(201).json({ data: toVoteResponse(vote) });
};

const list = async (req, res) => {
  const query = req.validated.query;
  const { items, total } = await votesService.list(query);
  res.json({ data: items.map(toVoteResponse), meta: buildMeta(query, total) });
};

const statistics = async (req, res) => {
  const stats = await votesService.statistics();
  res.json({ data: stats });
};

module.exports = { cast, list, statistics };
