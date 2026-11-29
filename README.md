# Vectra Core

Multi-tenant logistics management platform based on the requirements in [`project_spec.md`](project_spec.md).

## Project status

The repository contains an Angular 22 standalone frontend, an Express 5 API written in strict TypeScript, Prisma 7, and PostgreSQL. Feature work F01–F10 and the Q01 route-catalogue check are merged into `main`. Several acceptance checks remain open; see [`tasks.md`](tasks.md) for verified evidence and outstanding work.

## Requirements

- Docker Desktop with Docker Compose, for the full stack.
- Node.js `>=26` and npm `12.1.0`, for running the frontend or API directly.

## Run the full stack with Docker

From the repository root, create a local environment file and set its placeholder values:

```sh
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead. Set a local `POSTGRES_PASSWORD` and a `JWT_SECRET` with at least 32 characters. Keep `.env` private; it is ignored by Git.

Build and start PostgreSQL, the API, the frontend, and the standalone Swagger UI:

```sh
docker compose up --build -d
docker compose ps
```

The API waits for PostgreSQL's health check and applies pending Prisma migrations when it starts. PostgreSQL data persists in the `postgres_data` volume. To stop the services while keeping database data, run `docker compose down`.

| Service | Address |
| --- | --- |
| Angular app (served by Nginx) | <http://localhost:4200> |
| API health | <http://localhost:5000/health/> |
| Swagger UI container | <http://localhost:8081/> |
| OpenAPI JSON | <http://localhost:5000/swagger.json> |
| PostgreSQL from the host | `localhost:5433` |

The Nginx frontend proxies `/api/` and `/health/` requests to the API. Swagger UI runs independently in its own container and loads the OpenAPI JSON from the API. To view service logs, run `docker compose logs -f api` or `docker compose logs -f swagger-ui`.

## Run apps directly

Start PostgreSQL using the Docker setup above, then create `backend/.env` from `.env.example`. The example `DATABASE_URL` points to the host-mapped database at `localhost:5433`; set the same local password in both `POSTGRES_PASSWORD` and the URL. Keep `JWT_SECRET` at least 32 characters.

Install dependencies and start the API in development mode:

```sh
cd backend
npm ci
npm run dev
```

In a second terminal, install frontend dependencies and start Angular:

```sh
cd frontend
npm ci
npm start
```

The app is available at <http://localhost:4200>. The local API allows that origin by default.

## Available scripts

Run each command from its application directory (`backend/` or `frontend/`).

| App | Command | Purpose |
| --- | --- | --- |
| Frontend | `npm start` | Start Angular's development server |
| Frontend | `npm run build` | Build the Angular app |
| Frontend | `npm run watch` | Rebuild on source changes |
| Frontend | `npm test -- --watch=false` | Run the frontend test suite once |
| Backend | `npm run dev` | Start the API with TypeScript watch mode |
| Backend | `npm run build` | Generate Prisma Client and compile TypeScript |
| Backend | `npm run typecheck` | Generate Prisma Client and type-check without emitting |
| Backend | `npm test` | Run the backend Node test suite |
| Backend | `npm start` | Apply deployed migrations and start the compiled API |
| Backend | `npm run prisma:generate` | Generate Prisma Client |
| Backend | `npm run prisma:migrate:dev` | Create/apply a development migration |
| Backend | `npm run prisma:migrate:deploy` | Apply checked-in migrations |
| Backend | `npm run db:seed:admin` | Create or rotate the configured system-admin password |

For Docker-based admin setup, set `SYSTEM_ADMIN_EMAIL` and `SYSTEM_ADMIN_PASSWORD` in the root `.env` file, then run `docker compose exec api npm run db:seed:admin`. The password must contain at least 12 characters. See [`backend/README.md`](backend/README.md) for the seed's safety behavior.

## Architecture and project files

The system is a modular monolith. Angular handles the client UI; Nginx serves it and proxies API traffic to Express. The API organizes HTTP handlers at the edge, application/domain logic in modules, and PostgreSQL persistence through Prisma. PostgreSQL is the only supported database target.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the architecture overview and [`docs/API.md`](docs/API.md) for API details.

- `frontend/` — Angular application and Nginx configuration.
- `backend/` — Express API, Prisma schema, migrations, and seed command.
- `docs/` — architecture and API documentation.
- `rapport/`, `presentation/` — final project delivery materials.
- `project_spec.md`, `agent.md`, `tasks.md` — product specification, working rules, and task evidence.
