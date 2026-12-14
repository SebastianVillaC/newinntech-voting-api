import { Router } from 'express';
import * as controller from './candidates.controller';

export const candidatesRoutes = Router();

candidatesRoutes.post('/', controller.create);
candidatesRoutes.get('/', controller.list);
candidatesRoutes.get('/:id', controller.getById);
candidatesRoutes.delete('/:id', controller.remove);
