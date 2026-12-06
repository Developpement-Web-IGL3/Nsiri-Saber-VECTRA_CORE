# Vectra Core architecture

The product is a modular monolith: one Express deployment hosts cohesive business modules over a shared PostgreSQL database. Angular is the client application, not a separately deployed backend service.

```mermaid
flowchart LR
  Browser --> Nginx
  Nginx --> Angular
  Nginx -->|/api and /health| Express
  Browser --> SwaggerUI
  SwaggerUI -->|loads /swagger.json; Try it out calls API| Express
  Express --> CompositionRoot
  CompositionRoot --> Identity
  CompositionRoot --> Countries
  CompositionRoot --> Warehouses
  CompositionRoot --> Shipments
  CompositionRoot --> OtherModules
  Countries -. public module API .-> Warehouses
  Warehouses -. public module API .-> Shipments
  Identity --> SharedContracts
  OtherModules --> SharedContracts
  Identity --> Prisma
  Countries --> Prisma
  Warehouses --> Prisma
  Shipments --> Prisma
  OtherModules --> Prisma
  Prisma --> PostgreSQL
```

Swagger UI is hosted by the standalone Compose service on port `8081` and proxied at `/swagger/` through the frontend on port `4200`; the API serves its OpenAPI document on port `5000`.

The application includes identity, administration, countries, warehouses, shipments, dashboard, team approvals, resources, messaging, and platform health. Role details marked UNKNOWN in `project_spec.md` remain unresolved until confirmed.

## Module boundaries

- Each business capability owns its `domain/`, `application/`, and `http/` code. Its `index.ts` is the public integration surface; the composition root and other modules must not import its internal files.
- Cross-module calls go through a module's public API. Country routes use the warehouse module API; warehouse routes use the shipment module API.
- Authentication middleware is exposed through the identity module API. The authenticated-user type and application error belong to `backend/src/shared/`.
- The Express composition root mounts module routers through their public APIs. Modules do not mount one another's routers.
- `backend/scripts/quality-gates.mjs` rejects cross-module internal imports, application-to-HTTP dependencies, domain imports outside the same module's domain, and import cycles.

Application services currently use Prisma directly for persistence. Module boundaries are enforced, but repository ports/adapters and a fully inward-only Clean Architecture dependency rule remain future work; the codebase does not claim that boundary is complete.

## Tenant and authorization invariants

- The authenticated user record is reloaded for every private request. The database, not JWT role or tenant claims, supplies the current role, status, and company.
- Tenant routes derive `companyId` from that user and include it in resource lookup and mutation predicates. Cross-tenant identifiers return the same not-found response as absent records.
- Country/warehouse and shipment/site relations use composite tenant foreign keys. Resource creators and message participants are constrained to the resource/message tenant by composite `(userId, companyId)` foreign keys.
- Deleting a company cascades its tenant users and data; a system administrator has no company and remains outside tenant relations.
- `infrastructure/logging/security-audit.ts` emits allowlisted JSON events for authentication and privileged account changes. Events contain only event/reason/role/status/change-category metadata; they omit user/company identifiers, email, username, password, token, request bodies, and exception text. These events go to stdout; retention and export requirements remain UNKNOWN.
- `tenant-isolation.integration.test.ts` runs against PostgreSQL in CI after migrations. It checks both database tenant constraints and cross-tenant API reads/writes; a local runtime result is not claimed when PostgreSQL is unavailable.

## Boundary status

The source graph has no import cycles. Cross-module internal imports and application-to-HTTP dependencies are covered by architecture-gate tests. Direct Prisma access from application services is still a documented Clean Architecture limitation. See [`CONVENTIONS.md`](CONVENTIONS.md) for coding conventions and quality commands.
