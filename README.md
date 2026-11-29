# Vectra Core

Multi-tenant logistics management rebuild based on the project blueprint in `project_spec.md`.

## Current stage

The platform uses Angular 22 standalone with Tailwind CSS 4, Express 5 with strict TypeScript, Prisma 7 and PostgreSQL. F01–F06 are merged into `main`; F07 team approvals are being delivered on `feature/team-approvals`. See [`tasks.md`](tasks.md) for verified progress and delivery status.

## Local setup

1. Copy `.env.example` to `.env` and replace the local PostgreSQL password.
2. Run `docker compose up --build`.
3. Open the frontend at <http://localhost:4200> and API health at <http://localhost:5000/health/>.

The initial Company/User migration runs when the API starts. Business feature APIs are still pending. PostgreSQL data is stored in the named `postgres_data` volume.

## Layout

- `frontend/` — Angular application and Nginx container.
- `backend/` — Express API, Prisma schema/configuration, PostgreSQL adapter.
- `docs/` — architecture and decisions.
- `rapport/`, `presentation/` — final delivery materials.
- `project_spec.md`, `agent.md`, `tasks.md` — project requirements and delivery record.
