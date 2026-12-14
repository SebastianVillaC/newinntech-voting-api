import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';

// Funciona igual al ejecutar desde src o desde dist
const specPath = path.join(__dirname, '../../docs/openapi.yaml');
const openapiDocument = YAML.parse(readFileSync(specPath, 'utf8'));

export const docsRoutes = Router();

docsRoutes.get('/openapi.json', (_req, res) => {
  res.json(openapiDocument);
});
docsRoutes.use(
  '/',
  swaggerUi.serve,
  swaggerUi.setup(openapiDocument, {
    customSiteTitle: 'API de Votaciones',
    swaggerOptions: { persistAuthorization: true },
  }),
);
