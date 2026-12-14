import { Router } from 'express';
import * as controller from './votes.controller';

export const votesRoutes = Router();

votesRoutes.post('/', controller.cast);
votesRoutes.get('/', controller.list);
votesRoutes.get('/statistics', controller.statistics);
