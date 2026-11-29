# Development conventions

These conventions describe the current Angular/Express/TypeScript codebase and the checks run by CI.

## Names and module layout

- Use kebab-case file names. Use PascalCase for classes/types and camelCase for variables, functions, and methods.
- Keep Angular pages and components standalone, named with the `app-` selector prefix, and grouped under `frontend/src/app/` by page or domain.
- Keep backend features under `backend/src/modules/<feature>/` with `domain/`, `application/`, and `http/` folders. Put shared infrastructure under `backend/src/infrastructure/`.
- Define request DTOs with Zod schemas and validate route input before calling application services.

## API errors and logging

- Return API errors in the stable envelope `{ "error": { "code": "...", "message": "..." } }`.
- Use explicit 4xx errors for expected validation, authentication, authorization, conflict, and missing-resource cases.
- Return a generic 500 message to clients. Log request metadata and the error category; do not log passwords, JWTs, request bodies, or raw exception details.
- Keep operational logs concise and structured around the event and request identifier when available.

## Configuration and secrets

- Read runtime configuration from environment variables and validate it in `backend/src/config/env.ts` with Zod.
- Require a PostgreSQL `DATABASE_URL`, a `JWT_SECRET` of at least 32 characters, and a valid `FRONTEND_ORIGIN`.
- Keep real `.env` files out of Git. `.env.example` contains placeholders only; never put credentials in source, workflow files, or logs.
- Use the root Compose environment for the container stack and `backend/.env` for direct local API execution.

## Quality commands

Run scripts from `frontend/` or `backend/` as appropriate. Both applications expose `lint`, `format`, `format:check`, `typecheck`, `test`, and `build`. Backend architecture and PostgreSQL-only checks are `npm run architecture:test` and `npm run architecture:check` (implemented under `backend/scripts/`). The GitHub Actions workflow runs these checks on pull requests and pushes to `main`.

## Known architecture follow-up

The current backend has no import cycles and keeps domain modules independent from HTTP and persistence. However, some application services import the Prisma client directly, and a few HTTP route files import other modules' application services. These are known Clean Architecture/modular-boundary violations; see `tasks.md` B14. Do not treat the current dependency graph checks as proof that these remaining boundaries are fully resolved.
