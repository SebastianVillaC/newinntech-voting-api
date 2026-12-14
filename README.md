# API de Votaciones

API RESTful para gestionar un sistema de votaciones: registro de votantes y candidatos, emisión de votos (un único voto por votante) y estadísticas de resultados.

Prueba técnica para el cargo de Desarrollador de Software en **New Inntech**.

## Tecnologías

| Componente | Versión |
| --- | --- |
| Node.js (LTS) | 26 |
| Express | 5.3 |
| PostgreSQL (Docker) | 19 |
| Prisma ORM (driver adapter `pg`) | 7.10 |
| Zod (validación) | 4.6 |
| JSON Web Token | 9 |
| Swagger UI (OpenAPI 3) | 5 |
| Jest + Supertest | 30 / 7 |

## Requisitos

- Node.js **26**.
- Docker con Docker Compose. PostgreSQL no necesita instalarse: corre en un contenedor expuesto en el puerto **55432** (no el 5432 por defecto, para evitar conflictos con una instalación local).

## Ejecución local

```bash
# 1. Instalar dependencias (genera también el cliente de Prisma)
npm install

# 2. Variables de entorno
cp .env.example .env

# 3. Levantar PostgreSQL en Docker
npm run db:up

# 4. Crear las tablas
npm run db:migrate

# 5. (Opcional) Cargar datos de ejemplo: 4 candidatos, 15 votantes y 12 votos
npm run db:seed

# 6. Iniciar la API
npm start            # o: npm run dev (se reinicia al guardar cambios)
```

- API: http://localhost:3000
- Documentación Swagger: http://localhost:3000/docs

### Scripts

| Script | Descripción |
| --- | --- |
| `npm start` / `npm run dev` | Inicia la API (dev: con `--watch`) |
| `npm run db:up` / `db:down` | Levanta / detiene PostgreSQL |
| `npm run db:migrate` | Aplica las migraciones |
| `npm run db:seed` | Reinicia los datos y carga datos de ejemplo |
| `npm test` | Ejecuta las pruebas (usa la base `voting_test`, se crea sola) |

### Variables de entorno

| Variable | Descripción | Por defecto en `.env.example` |
| --- | --- | --- |
| `PORT` | Puerto HTTP | `3000` |
| `DATABASE_URL` | Conexión a PostgreSQL | `postgresql://voting:voting@localhost:55432/voting` |
| `JWT_SECRET` | Secreto para firmar los tokens | `cambia-este-secreto` |
| `JWT_EXPIRES_IN` | Vigencia del token | `1h` |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Credenciales para obtener el token | `admin` / `admin123` |

## Autenticación (JWT)

Todos los endpoints requieren el header `Authorization: Bearer <token>`, excepto `POST /auth/login`, `/docs` y `/health`.
El token se obtiene con las credenciales del administrador definidas en el `.env`. En Swagger se usa el botón **Authorize**.

## Endpoints

| Método | Ruta | Descripción | Respuestas |
| --- | --- | --- | --- |
| POST | `/auth/login` | Obtener token JWT | 200, 400, 401 |
| POST | `/voters` | Registrar votante | 201, 400, 409 |
| GET | `/voters` | Listar votantes (`page`, `limit`, `name`, `email`, `has_voted`) | 200, 400 |
| GET | `/voters/{id}` | Detalle de un votante | 200, 400, 404 |
| DELETE | `/voters/{id}` | Eliminar votante | 204, 404, 409 |
| POST | `/candidates` | Registrar candidato | 201, 400, 409 |
| GET | `/candidates` | Listar candidatos (`page`, `limit`, `name`, `party`) | 200, 400 |
| GET | `/candidates/{id}` | Detalle de un candidato | 200, 400, 404 |
| DELETE | `/candidates/{id}` | Eliminar candidato | 204, 404, 409 |
| POST | `/votes` | Emitir un voto | 201, 400, 404, 409 |
| GET | `/votes` | Listar votos (`page`, `limit`, `candidate_id`) | 200, 400 |
| GET | `/votes/statistics` | Estadísticas de la votación | 200 |

Todos los endpoints protegidos responden **401** si falta el token o si es inválido.

### Formato de respuestas

```jsonc
// Recurso
{ "data": { ... } }

// Lista paginada
{ "data": [ ... ], "meta": { "page": 1, "limit": 10, "total": 15, "total_pages": 2 } }

// Error
{ "error": { "code": "VALIDATION_ERROR", "message": "Los datos enviados no son válidos",
             "details": [ { "field": "email", "message": "El email no es válido" } ] } }
```

Códigos de error: `VALIDATION_ERROR`, `INVALID_JSON`, `TOKEN_REQUIRED`, `INVALID_TOKEN`, `INVALID_CREDENTIALS`, `VOTER_NOT_FOUND`, `CANDIDATE_NOT_FOUND`, `ROUTE_NOT_FOUND`, `EMAIL_ALREADY_REGISTERED`, `VOTER_IS_CANDIDATE`, `CANDIDATE_IS_VOTER`, `VOTER_ALREADY_VOTED`, `VOTER_HAS_VOTED`, `CANDIDATE_HAS_VOTES`, `INTERNAL_ERROR`.

## Ejemplos con curl

```bash
# Obtener token (se guarda en la variable TOKEN)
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

**Registrar un candidato** (`party` y `email` son opcionales)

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
curl -s -X DELETE http://localhost:3000/candidates/1 -H "Authorization: Bearer $TOKEN"   # 204 sin cuerpo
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

**Listar votos y estadísticas**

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

Estadísticas generadas con los datos de ejemplo (`npm run db:seed`), ejecutadas desde Swagger:

![Estadísticas de la votación](docs/screenshots/statistics-swagger.png)

Documentación de la API en Swagger:

![Swagger UI](docs/screenshots/swagger-overview.png)

## Arquitectura

**Arquitectura en capas organizada por módulos (package by feature).** Cada recurso de la API tiene su propia carpeta, y dentro de ella el código se separa por responsabilidad:

```
src/
├── app.js                  # Configuración de Express: middlewares, rutas y errores
├── server.js               # Arranque del servidor y cierre ordenado
├── config/                 # Variables de entorno (validadas), cliente Prisma, Zod en español
├── docs/                   # Especificación OpenAPI y Swagger UI
├── errors/AppError.js      # Error de aplicación con código HTTP y código de negocio
├── middlewares/            # validate, authenticate (JWT), notFound, errorHandler
├── utils/                  # Paginación y esquemas compartidos
└── modules/
    ├── auth/               # Login y emisión de tokens
    ├── voters/             # *.routes → *.controller → *.service (+ *.schema, *.mapper)
    ├── candidates/
    └── votes/              # Emisión de votos, listado y estadísticas
prisma/                     # Esquema, migraciones y seed
tests/                      # Pruebas de integración (Jest + Supertest)
```

Flujo de una petición: **route → validación (Zod) → controller → service → Prisma**.

- **routes**: definen el endpoint y sus validaciones.
- **controller**: solo traduce HTTP (status, headers, formato de respuesta).
- **service**: reglas de negocio (un único voto, votante ≠ candidato, transacciones).
- **schema**: validación y normalización de la entrada.
- **mapper**: expone los campos con los nombres del enunciado (`has_voted`, `voter_id`…).

Los errores de negocio se lanzan como `AppError`, y un único `errorHandler` construye todas las respuestas de error con el mismo formato.

**¿Por qué no Hexagonal o Clean Architecture?** El dominio es pequeño (tres entidades y pocas reglas). Agregar puertos, adaptadores y casos de uso duplicaría la estructura sin aportar valor real en este alcance. Las capas por módulo mantienen las reglas de negocio separadas y fáciles de encontrar. Si el dominio creciera, el siguiente paso natural sería introducir repositorios por módulo para desacoplar los servicios de Prisma.

## Decisiones de diseño

- **Un único voto por votante**, garantizado en tres niveles:
  1. El servicio comprueba que el votante exista y no haya votado.
  2. En la transacción, `has_voted` se actualiza de forma condicionada (`WHERE has_voted = false`): si llegan dos peticiones simultáneas, solo una lo logra. Hay un test que lo comprueba.
  3. `voter_id` es `UNIQUE` en la tabla `votes`.
- **Integridad de los datos**: registrar el voto, marcar `has_voted = true` e incrementar `votes` del candidato ocurren en **una sola transacción**. Si algo falla, no se aplica ningún cambio.
- **Votante ≠ candidato**: el enunciado no define cómo identificar a una persona en ambas listas, así que el candidato tiene un `email` **opcional**. Si el candidato tiene email, se compara por email; si no, por nombre (sin distinguir mayúsculas ni espacios extra). La regla se aplica en ambos sentidos y responde **409**.
- **Eliminaciones**: no se puede eliminar un votante que ya votó ni un candidato que tiene votos (**409**), para no alterar resultados ya emitidos. Las claves foráneas usan `ON DELETE RESTRICT` como respaldo.
- **Estadísticas**: los votos por candidato se cuentan desde la tabla `votes` (fuente de verdad). Los porcentajes se redondean a 2 decimales, valen 0 cuando aún no hay votos, y los candidatos se ordenan de mayor a menor. Además del total de votantes que han votado, se incluye el porcentaje de participación.
- **Validación estricta**: los cuerpos rechazan campos no permitidos (por ejemplo, no se puede enviar `has_voted` ni `votes`). Los emails se guardan en minúsculas y los nombres sin espacios sobrantes.
- **REST**: `201` + header `Location` al crear, `204` al eliminar, `404` para recursos inexistentes, `409` para conflictos de negocio y `400` para entradas inválidas.

## Pruebas

```bash
npm test
```

Son 24 pruebas de integración contra PostgreSQL real, en una base de datos aparte (`voting_test`) que se crea y migra automáticamente. Cubren:

- autenticación;
- validaciones, duplicados, filtros y paginación;
- la regla votante ≠ candidato;
- el voto único, incluida la concurrencia;
- la transacción del voto;
- las restricciones de eliminación;
- el cálculo de estadísticas.
