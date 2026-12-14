/**
 * Datos de ejemplo: borra los datos actuales y crea candidatos, votantes y algunos votos.
 * Los votos se emiten con el mismo servicio que usa la API, para mantener los contadores coherentes.
 */
const prisma = require('../src/config/prisma');
const votesService = require('../src/modules/votes/votes.service');

const candidates = [
  { name: 'Carlos Ruiz', party: 'Partido Azul', email: 'carlos.ruiz@mail.com' },
  { name: 'Diana Torres', party: 'Partido Verde', email: 'diana.torres@mail.com' },
  { name: 'Esteban Gómez', party: 'Partido Rojo', email: 'esteban.gomez@mail.com' },
  { name: 'Lucía Martínez', party: null, email: null },
];

const voters = [
  'Ana Pérez', 'Bruno Díaz', 'Camila Rojas', 'Daniel Castro', 'Elena Vargas',
  'Felipe Morales', 'Gabriela Ríos', 'Hugo Herrera', 'Isabel Mendoza', 'Juan Ortiz',
  'Karen López', 'Luis Ramírez', 'María Suárez', 'Nicolás Peña', 'Olga Jiménez',
].map((name) => ({
  name,
  email: `${name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(' ', '.')}@mail.com`,
}));

// Índice del candidato elegido por cada uno de los primeros 12 votantes (3 no votan).
const choices = [0, 1, 0, 2, 0, 1, 0, 3, 1, 0, 2, 1];

async function main() {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE votes, voters, candidates RESTART IDENTITY CASCADE');

  const createdCandidates = [];
  for (const data of candidates) createdCandidates.push(await prisma.candidate.create({ data }));

  const createdVoters = [];
  for (const data of voters) createdVoters.push(await prisma.voter.create({ data }));

  for (const [i, candidateIndex] of choices.entries()) {
    await votesService.cast({
      voter_id: createdVoters[i].id,
      candidate_id: createdCandidates[candidateIndex].id,
    });
  }

  console.log(
    `Seed completado: ${createdCandidates.length} candidatos, ${createdVoters.length} votantes, ${choices.length} votos.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
