const candidatesService = require('./candidates.service');
const { toCandidateResponse } = require('./candidates.mapper');
const { buildMeta } = require('../../utils/pagination');

const create = async (req, res) => {
  const candidate = await candidatesService.create(req.validated.body);
  res.status(201).location(`/candidates/${candidate.id}`).json({ data: toCandidateResponse(candidate) });
};

const list = async (req, res) => {
  const query = req.validated.query;
  const { items, total } = await candidatesService.list(query);
  res.json({ data: items.map(toCandidateResponse), meta: buildMeta(query, total) });
};

const getById = async (req, res) => {
  const candidate = await candidatesService.getById(req.validated.params.id);
  res.json({ data: toCandidateResponse(candidate) });
};

const remove = async (req, res) => {
  await candidatesService.remove(req.validated.params.id);
  res.status(204).end();
};

module.exports = { create, list, getById, remove };
