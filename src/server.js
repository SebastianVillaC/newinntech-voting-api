const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');

const server = app.listen(env.PORT, () => {
  console.log(`API de votaciones escuchando en http://localhost:${env.PORT}`);
  console.log(`Documentación Swagger en http://localhost:${env.PORT}/docs`);
});

const shutdown = async (signal) => {
  console.log(`${signal} recibido, cerrando el servidor...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
