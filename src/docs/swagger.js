const fs = require('node:fs');
const path = require('node:path');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');

const openapiDocument = YAML.parse(fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8'));

const swaggerRouter = require('express').Router();

swaggerRouter.get('/openapi.json', (req, res) => res.json(openapiDocument));
swaggerRouter.use(
  '/',
  swaggerUi.serve,
  swaggerUi.setup(openapiDocument, {
    customSiteTitle: 'API de Votaciones - Docs',
    swaggerOptions: { persistAuthorization: true },
  }),
);

module.exports = swaggerRouter;
