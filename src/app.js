const express = require('express');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const votersRoutes = require('./modules/voters/voters.routes');
const candidatesRoutes = require('./modules/candidates/candidates.routes');
const votesRoutes = require('./modules/votes/votes.routes');

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/voters', votersRoutes);
app.use('/candidates', candidatesRoutes);
app.use('/votes', votesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
