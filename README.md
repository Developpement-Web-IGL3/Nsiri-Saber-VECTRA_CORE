# Vectra Core

Multi-tenant logistics management rebuild based on the project blueprint in `project_spec.md`.

## Current stage

The platform uses Angular 22 standalone with Tailwind CSS 4, Express 5 with strict TypeScript, Prisma 7 and PostgreSQL. F01–F09 are merged into `main`; F10 health and API documentation are being completed on `feature/platform-health-docs`. See [`tasks.md`](tasks.md) for verified progress and delivery status.

## Local setup

1. Copy `.env.example` to `.env` and replace the local PostgreSQL password.
2. Run `docker compose up --build`.
3. Open the frontend at <http://localhost:4200> and API health at <http://localhost:5000/health/>.

The API applies pending Prisma migrations when it starts. PostgreSQL data is stored in the named `postgres_data` volume.

## Layout

- `frontend/` — Angular application and Nginx container.
- `backend/` — Express API, Prisma schema/configuration, PostgreSQL adapter.
- `docs/` — architecture and decisions.
- `rapport/`, `presentation/` — final delivery materials.
- `project_spec.md`, `agent.md`, `tasks.md` — project requirements and delivery record.
