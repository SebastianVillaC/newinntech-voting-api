const express = require('express');
const authenticate = require('./middlewares/authenticate');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const authRoutes = require('./modules/auth/auth.routes');
const votersRoutes = require('./modules/voters/voters.routes');
const candidatesRoutes = require('./modules/candidates/candidates.routes');
const votesRoutes = require('./modules/votes/votes.routes');
const swaggerRouter = require('./docs/swagger');

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// Rutas públicas
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/docs', swaggerRouter);
app.use('/auth', authRoutes);

// Rutas protegidas con JWT
app.use('/voters', authenticate, votersRoutes);
app.use('/candidates', authenticate, candidatesRoutes);
app.use('/votes', authenticate, votesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
