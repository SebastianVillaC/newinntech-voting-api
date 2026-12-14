const authService = require('./auth.service');

const login = (req, res) => {
  res.json({ data: authService.login(req.validated.body) });
};

module.exports = { login };
