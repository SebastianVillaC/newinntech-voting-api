const { Router } = require('express');
const validate = require('../../middlewares/validate');
const { idParamSchema } = require('../../utils/schemas');
const { createVoterSchema, listVotersQuerySchema } = require('./voters.schema');
const controller = require('./voters.controller');

const router = Router();

router.post('/', validate({ body: createVoterSchema }), controller.create);
router.get('/', validate({ query: listVotersQuerySchema }), controller.list);
router.get('/:id', validate({ params: idParamSchema }), controller.getById);
router.delete('/:id', validate({ params: idParamSchema }), controller.remove);

module.exports = router;
