# API de Votaciones

API RESTful para gestionar un sistema de votaciones: registro de votantes y candidatos, emisión de votos con un único voto por votante, y estadísticas de resultados.

Prueba técnica para el cargo de Desarrollador de Software en **New Inntech**.

## Tecnologías

| Componente | Versión |
| --- | --- |
| Node.js | 26 LTS |
| TypeScript | 7.0 |
| Express | 5.3 |
| PostgreSQL en Docker | 19 |
| Prisma ORM | 7.10 |
| Zod | 4.6 |
| JSON Web Token | 9 |
| Swagger UI | 5 |
| Vitest + Supertest | 5 / 7 |

## Requisitos

- Node.js 26.
- Docker con Docker Compose.

No hace falta instalar PostgreSQL: corre en un contenedor en el puerto **55432**. Se usa ese puerto en lugar del 5432 para no chocar con una instalación local.

## Ejecución local

```bash
npm install            # instala dependencias y genera el cliente de Prisma
cp .env.example .env
npm run db:up          # levanta PostgreSQL
npm run db:migrate     # crea las tablas
npm run db:seed        # opcional: 4 candidatos, 15 votantes y 12 votos de ejemplo
npm run build
npm start
```

Para desarrollo basta con `npm run dev`, que ejecuta el código TypeScript directamente y se reinicia al guardar.

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs

### Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Inicia la API en modo desarrollo |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm start` | Inicia la versión compilada |
| `npm run typecheck` | Revisa los tipos sin compilar |
| `npm test` | Ejecuta las pruebas |
| `npm run db:up` / `db:down` | Levanta o detiene PostgreSQL |
| `npm run db:migrate` | Aplica las migraciones |
| `npm run db:seed` | Borra los datos y carga los de ejemplo |

### Variables de entorno

| Variable | Descripción | Valor en `.env.example` |
| --- | --- | --- |
| `PORT` | Puerto de la API | `3000` |
| `DATABASE_URL` | Conexión a PostgreSQL | `postgresql://voting:voting@localhost:55432/voting` |
| `JWT_SECRET` | Secreto para firmar los tokens | `cambia-este-secreto` |
| `JWT_EXPIRES_IN` | Duración del token | `1h` |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Credenciales para pedir el token | `admin` / `admin123` |

## Autenticación

Todos los endpoints piden el header `Authorization: Bearer <token>`, menos `POST /auth/login`, `/docs` y `/health`. El token se obtiene con el usuario y la contraseña definidos en el `.env`. En Swagger se pega en el botón **Authorize**.

## Endpoints

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| POST | `/auth/login` | Obtener token | 200, 400, 401 |
| POST | `/voters` | Registrar votante | 201, 400, 409 |
| GET | `/voters` | Listar votantes. Filtros: `name`, `email`, `has_voted` | 200, 400 |
| GET | `/voters/{id}` | Detalle de un votante | 200, 400, 404 |
| DELETE | `/voters/{id}` | Eliminar votante | 204, 404, 409 |
| POST | `/candidates` | Registrar candidato | 201, 400, 409 |
| GET | `/candidates` | Listar candidatos. Filtros: `name`, `party` | 200, 400 |
| GET | `/candidates/{id}` | Detalle de un candidato | 200, 400, 404 |
| DELETE | `/candidates/{id}` | Eliminar candidato | 204, 404, 409 |
| POST | `/votes` | Emitir un voto | 201, 400, 404, 409 |
| GET | `/votes` | Listar votos. Filtro: `candidate_id` | 200, 400 |
| GET | `/votes/statistics` | Estadísticas de la votación | 200 |

Los listados aceptan `page` y `limit`, por defecto 1 y 10. Cualquier endpoint protegido responde 401 si el token falta o no es válido.

### Formato de respuestas

```jsonc
// Un recurso
{ "data": { ... } }

// Un listado
{ "data": [ ... ], "meta": { "page": 1, "limit": 10, "total": 15, "total_pages": 2 } }

// Un error
{ "error": { "code": "VALIDATION_ERROR", "message": "Los datos enviados no son válidos",
             "details": [ { "field": "email", "message": "El email no es válido" } ] } }
```

Códigos de error: `VALIDATION_ERROR`, `INVALID_JSON`, `TOKEN_REQUIRED`, `INVALID_TOKEN`, `INVALID_CREDENTIALS`, `VOTER_NOT_FOUND`, `CANDIDATE_NOT_FOUND`, `ROUTE_NOT_FOUND`, `EMAIL_ALREADY_REGISTERED`, `VOTER_IS_CANDIDATE`, `CANDIDATE_IS_VOTER`, `VOTER_ALREADY_VOTED`, `VOTER_HAS_VOTED`, `CANDIDATE_HAS_VOTES`, `INTERNAL_ERROR`.

## Ejemplos con curl

Primero se pide el token y se guarda en una variable:

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  | node -pe "JSON.parse(require('fs').readFileSync(0)).data.access_token")
```

**Registrar un votante**

```bash
curl -s -X POST http://localhost:3000/voters \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Ana Pérez","email":"ana@mail.com"}'
```

```json
{ "data": { "id": 1, "name": "Ana Pérez", "email": "ana@mail.com", "has_voted": false, "created_at": "2026-12-14T19:52:15.237Z" } }
```

**Registrar un candidato.** `party` y `email` son opcionales.

```bash
curl -s -X POST http://localhost:3000/candidates \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Carlos Ruiz","party":"Partido Azul","email":"carlos@mail.com"}'
```

```json
{ "data": { "id": 1, "name": "Carlos Ruiz", "party": "Partido Azul", "email": "carlos@mail.com", "votes": 0, "created_at": "2026-12-14T19:52:15.266Z" } }
```

**Listar con filtros y paginación**

```bash
curl -s "http://localhost:3000/voters?has_voted=false&name=ana&page=1&limit=5" -H "Authorization: Bearer $TOKEN"
curl -s "http://localhost:3000/candidates?party=azul" -H "Authorization: Bearer $TOKEN"
```

**Consultar y eliminar**

```bash
curl -s http://localhost:3000/voters/1 -H "Authorization: Bearer $TOKEN"
curl -s -X DELETE http://localhost:3000/candidates/1 -H "Authorization: Bearer $TOKEN"
```

**Emitir un voto**

```bash
curl -s -X POST http://localhost:3000/votes \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"voter_id":1,"candidate_id":1}'
```

```json
{ "data": { "id": 1, "voter_id": 1, "candidate_id": 1, "created_at": "2026-12-14T19:52:49.515Z",
            "voter": { "id": 1, "name": "Ana Pérez" },
            "candidate": { "id": 1, "name": "Carlos Ruiz", "party": "Partido Azul" } } }
```

Si el mismo votante intenta votar otra vez:

```json
{ "error": { "code": "VOTER_ALREADY_VOTED", "message": "El votante ya emitió su voto" } }
```

**Listar votos y ver estadísticas**

```bash
curl -s http://localhost:3000/votes -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:3000/votes/statistics -H "Authorization: Bearer $TOKEN"
```

```json
{
  "data": {
    "total_votes": 12,
    "total_voters": 15,
    "voters_who_voted": 12,
    "participation_percentage": 80,
    "candidates": [
      { "candidate_id": 1, "name": "Carlos Ruiz", "party": "Partido Azul", "votes": 5, "percentage": 41.67 },
      { "candidate_id": 2, "name": "Diana Torres", "party": "Partido Verde", "votes": 4, "percentage": 33.33 },
      { "candidate_id": 3, "name": "Esteban Gómez", "party": "Partido Rojo", "votes": 2, "percentage": 16.67 },
      { "candidate_id": 4, "name": "Lucía Martínez", "party": null, "votes": 1, "percentage": 8.33 }
    ]
  }
}
```

## Capturas

Estadísticas con los datos de ejemplo, consultadas desde Swagger:

![Estadísticas de la votación](docs/screenshots/statistics-swagger.png)

Documentación en Swagger:

![Swagger UI](docs/screenshots/swagger-overview.png)

## Arquitectura

El proyecto usa una **arquitectura en capas organizada por módulos**. Cada recurso tiene su carpeta y dentro el código se separa por responsabilidad.

```
src/
├── app.ts                 # Express: middlewares, rutas y manejo de errores
├── server.ts              # arranque del servidor
├── config/                # variables de entorno, cliente de Prisma y Zod
├── docs/                  # Swagger UI
├── errors/                # AppError
├── middlewares/           # autenticación, 404 y manejo de errores
├── utils/                 # paginación y esquemas compartidos
└── modules/
    ├── auth/
    ├── voters/            # routes, controller, service, schema y mapper
    ├── candidates/
    └── votes/
docs/                      # especificación OpenAPI y capturas
prisma/                    # esquema, migraciones y seed
tests/                     # pruebas de integración
```

Una petición pasa por **route → controller → service → Prisma**:

- **route**: define el endpoint.
- **controller**: valida la entrada con el schema y arma la respuesta HTTP.
- **service**: tiene las reglas de negocio y las transacciones.
- **schema**: esquemas de Zod. De ellos salen también los tipos de TypeScript.
- **mapper**: devuelve los campos con los nombres del enunciado, como `has_voted` o `voter_id`.

Los errores de negocio se lanzan como `AppError` y un único middleware arma todas las respuestas de error, así todas tienen el mismo formato.

**¿Por qué no Hexagonal o Clean Architecture?** El dominio es pequeño: tres entidades y pocas reglas. Puertos, adaptadores y casos de uso agregarían mucha estructura sin un beneficio real para este alcance. Si el proyecto creciera, el siguiente paso sería agregar repositorios por módulo para separar los servicios de Prisma.

## Decisiones de diseño

- **Un voto por votante.** Se controla en tres puntos:
  - el servicio revisa que el votante exista y no haya votado;
  - `has_voted` se actualiza solo si todavía es `false`, así dos peticiones al mismo tiempo no cuentan dos votos;
  - `voter_id` es único en la tabla `votes`.
- **Integridad.** Guardar el voto, marcar `has_voted` y sumar el voto al candidato ocurren en una sola transacción.
- **Votante y candidato.** El enunciado no dice cómo saber si son la misma persona, así que el candidato tiene un `email` opcional. Si lo tiene, se compara por email; si no, por nombre sin distinguir mayúsculas. La regla funciona en los dos sentidos y responde 409.
- **Eliminaciones.** No se puede borrar un votante que ya votó ni un candidato con votos, porque cambiaría los resultados. Las llaves foráneas usan `ON DELETE RESTRICT` como respaldo.
- **Estadísticas.** Los votos se cuentan desde la tabla `votes`. Los porcentajes se redondean a dos decimales, son 0 cuando no hay votos y los candidatos salen ordenados de mayor a menor. Además del total de votantes que votaron, se incluye el porcentaje de participación.
- **Validación estricta.** No se aceptan campos que no correspondan, por ejemplo `has_voted` o `votes` en el body. Los emails se guardan en minúsculas y los nombres sin espacios de sobra.
- **REST.** `201` con header `Location` al crear, `204` al eliminar, `404` si no existe, `409` para conflictos y `400` para datos inválidos.

## Pruebas

```bash
npm test
```

Son 24 pruebas de integración con Vitest y Supertest contra PostgreSQL. Usan una base aparte, `voting_test`, que se crea y migra sola. Cubren:

- autenticación;
- validaciones, duplicados, filtros y paginación;
- la regla entre votante y candidato;
- el voto único, incluso con peticiones simultáneas;
- la transacción del voto;
- las restricciones al eliminar;
- el cálculo de estadísticas.
