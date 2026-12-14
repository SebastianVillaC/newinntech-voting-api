import express from 'express';
import { docsRoutes } from './docs/swagger';
import { authenticate } from './middlewares/authenticate';
import { errorHandler } from './middlewares/errorHandler';
import { notFound } from './middlewares/notFound';
import { authRoutes } from './modules/auth/auth.routes';
import { candidatesRoutes } from './modules/candidates/candidates.routes';
import { votersRoutes } from './modules/voters/voters.routes';
import { votesRoutes } from './modules/votes/votes.routes';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.use('/docs', docsRoutes);
app.use('/auth', authRoutes);

app.use('/voters', authenticate, votersRoutes);
app.use('/candidates', authenticate, candidatesRoutes);
app.use('/votes', authenticate, votesRoutes);

app.use(notFound);
app.use(errorHandler);
