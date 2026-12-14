const { Router } = require('express');
const validate = require('../../middlewares/validate');
const { castVoteSchema, listVotesQuerySchema } = require('./votes.schema');
const controller = require('./votes.controller');

const router = Router();

router.post('/', validate({ body: castVoteSchema }), controller.cast);
router.get('/', validate({ query: listVotesQuerySchema }), controller.list);
router.get('/statistics', controller.statistics);

module.exports = router;
