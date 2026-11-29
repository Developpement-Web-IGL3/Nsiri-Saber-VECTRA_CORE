# Vectra Core architecture

The product is a modular monolith split into an Angular standalone client and an Express API. PostgreSQL is the only database target. The diagram below shows the intended dependency direction; the current implementation gaps are listed in the boundary audit below.

```mermaid
flowchart LR
  Browser --> Nginx
  Nginx --> Angular
  Nginx -->|/api and /health| Express
  Browser --> SwaggerUI
  SwaggerUI -->|loads /swagger.json; Try it out calls API| Express
  Express --> UseCases
  UseCases --> Domain
  UseCases --> PrismaAdapter
  PrismaAdapter --> PostgreSQL
```

Swagger UI is hosted by the standalone Compose service on port `8081`; the API serves its OpenAPI document on port `5000`.

The application includes identity, administration, countries, warehouses, shipments, dashboard, team approvals, resources, messaging, and platform health. Role details marked UNKNOWN in `project_spec.md` remain unresolved until confirmed.

## Tenant and authorization invariants

- The authenticated user record is reloaded for every private request. The database, not JWT role or tenant claims, supplies the current role, status, and company.
- Tenant routes derive `companyId` from that user and include it in resource lookup and mutation predicates. Cross-tenant identifiers return the same not-found response as absent records.
- Country/warehouse and shipment/site relations use composite tenant foreign keys. Resource creators and message participants are constrained to the resource/message tenant by composite `(userId, companyId)` foreign keys.
- Deleting a company cascades its tenant users and data; a system administrator has no company and remains outside tenant relations.
- `infrastructure/logging/security-audit.ts` emits allowlisted JSON events for authentication and privileged account changes. Events contain only event/reason/role/status/change-category metadata; they omit user/company identifiers, email, username, password, token, request bodies, and exception text. These events go to stdout; retention and export requirements remain UNKNOWN.
- `tenant-isolation.integration.test.ts` runs against PostgreSQL in CI after migrations. It checks both database tenant constraints and cross-tenant API reads/writes; a local runtime result is not claimed when PostgreSQL is unavailable.

## Current boundary audit

The backend source graph currently has no import cycles, and domain folders do not import HTTP or persistence adapters. The Clean Architecture boundary is not fully satisfied: application services import the Prisma client directly, while country/warehouse HTTP routes also call application services owned by other modules. The static gates are implemented in `backend/scripts/quality-gates.mjs`; track the refactor and validation in `tasks.md` B14. See [`CONVENTIONS.md`](CONVENTIONS.md) for current quality commands and coding conventions.
