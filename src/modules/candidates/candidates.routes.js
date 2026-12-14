const { Router } = require('express');
const validate = require('../../middlewares/validate');
const { idParamSchema } = require('../../utils/schemas');
const { createCandidateSchema, listCandidatesQuerySchema } = require('./candidates.schema');
const controller = require('./candidates.controller');

const router = Router();

router.post('/', validate({ body: createCandidateSchema }), controller.create);
router.get('/', validate({ query: listCandidatesQuerySchema }), controller.list);
router.get('/:id', validate({ params: idParamSchema }), controller.getById);
router.delete('/:id', validate({ params: idParamSchema }), controller.remove);

module.exports = router;
