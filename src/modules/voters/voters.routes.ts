import { Router } from 'express';
import * as controller from './voters.controller';

export const votersRoutes = Router();

votersRoutes.post('/', controller.create);
votersRoutes.get('/', controller.list);
votersRoutes.get('/:id', controller.getById);
votersRoutes.delete('/:id', controller.remove);
