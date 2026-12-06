# Development conventions

These conventions describe the current Angular/Express/TypeScript codebase and the checks run by CI.

## Names and module layout

- Use kebab-case file names. Use PascalCase for classes/types and camelCase for variables, functions, and methods.
- Keep Angular pages and components standalone, named with the `app-` selector prefix, and grouped under `frontend/src/app/` by page or domain.
- Keep backend features under `backend/src/modules/<feature>/` with `domain/`, `application/`, `http/`, and a public `index.ts` module API. Put cross-module contracts under `backend/src/shared/` and technical infrastructure under `backend/src/infrastructure/`.
- Import another feature only through its `modules/<feature>/index.ts`; never reach into another module's `domain/`, `application/`, or `http/` internals. Keep the Express composition root as the only place that mounts module routers.
- Keep application code independent of HTTP. Domain code must only depend on its own domain and shared, framework-free contracts.
- Define request DTOs with Zod schemas and validate route input before calling application services.

## API errors and logging

- Return API errors in the stable envelope `{ "error": { "code": "...", "message": "..." } }`.
- Use explicit 4xx errors for expected validation, authentication, authorization, conflict, and missing-resource cases.
- Return a generic 500 message to clients. Log request metadata and the error category; do not log passwords, JWTs, request bodies, or raw exception details.
- Keep operational logs concise and structured around the event and request identifier when available.

## Configuration and secrets

- Read runtime configuration from environment variables and validate it in `backend/src/config/env.ts` with Zod.
- Require a PostgreSQL `DATABASE_URL`, a `JWT_SECRET` of at least 32 characters, and valid `FRONTEND_ORIGIN` and `SWAGGER_ORIGIN` values.
- Keep real `.env` files out of Git. `.env.example` contains placeholders only; never put credentials in source, workflow files, or logs.
- Use the root Compose environment for the container stack and `backend/.env` for direct local API execution.

## Quality commands

Run scripts from `frontend/` or `backend/` as appropriate. Both applications expose `lint`, `format`, `format:check`, `typecheck`, `test`, and `build`. Backend architecture and PostgreSQL-only checks are `npm run architecture:test` and `npm run architecture:check` (implemented under `backend/scripts/`). The GitHub Actions workflow runs these checks on pull requests and pushes to `main`.

## Angular application conventions

- Bootstrap the standalone root component with `bootstrapApplication`; register router and HTTP providers in `app.config.ts`.
- Keep application paths in `app.routes.ts`, load page components lazily, and use functional guards. Use `RouterLink`/`RouterLinkActive` for links and the injected `Router` for programmatic navigation.
- Use `signal` for writable view state and `computed` for derived state. Add `effect` only to synchronize with an external side effect; derive values in `computed` or directly from signals otherwise.
- Inject services with `inject()`. Services own API access through `HttpClient`; configure cross-cutting request behavior with functional interceptors. Components must not call `fetch`, XHR, or third-party HTTP clients.
- Use standalone Reactive Forms with explicit validators. Keep validation feedback associated with the relevant field and expose submit errors with an accessible live/alert role.
- Set `ChangeDetectionStrategy.OnPush` on components. End long-lived subscriptions with `takeUntilDestroyed(inject(DestroyRef))`; clear timers and other imperative resources with `DestroyRef.onDestroy`.
- Use semantic elements, visible keyboard focus, accessible names, and sufficient contrast. Keep navigation landmarks labelled. Use Tailwind responsive breakpoints (`sm`, `md`, `lg`, `xl`) to adapt layouts and preserve usable touch targets on narrow screens.
- Verify keyboard and screen-reader behavior and responsive layouts in a running browser before claiming runtime accessibility or visual parity; static lint alone does not establish those results.

## Known architecture limitation

Cross-module calls now use public module APIs, shared identity/error contracts no longer depend on identity internals, and architecture gates reject imports into another module's internals or application-to-HTTP dependencies. Application services still use Prisma directly; repository ports/adapters are not yet implemented, so the full Clean Architecture dependency rule remains open in `docs/tasks.md` B14.
