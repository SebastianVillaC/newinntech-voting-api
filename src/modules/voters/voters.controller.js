const votersService = require('./voters.service');
const { toVoterResponse } = require('./voters.mapper');
const { buildMeta } = require('../../utils/pagination');

const create = async (req, res) => {
  const voter = await votersService.create(req.validated.body);
  res.status(201).location(`/voters/${voter.id}`).json({ data: toVoterResponse(voter) });
};

const list = async (req, res) => {
  const query = req.validated.query;
  const { items, total } = await votersService.list(query);
  res.json({ data: items.map(toVoterResponse), meta: buildMeta(query, total) });
};

const getById = async (req, res) => {
  const voter = await votersService.getById(req.validated.params.id);
  res.json({ data: toVoterResponse(voter) });
};

const remove = async (req, res) => {
  await votersService.remove(req.validated.params.id);
  res.status(204).end();
};

module.exports = { create, list, getById, remove };
