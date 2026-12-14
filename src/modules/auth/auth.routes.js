const { Router } = require('express');
const validate = require('../../middlewares/validate');
const { loginSchema } = require('./auth.schema');
const controller = require('./auth.controller');

const router = Router();

router.post('/login', validate({ body: loginSchema }), controller.login);

module.exports = router;
