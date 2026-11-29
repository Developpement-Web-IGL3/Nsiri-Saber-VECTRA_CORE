# Vectra Core architecture

The product is a modular monolith split into an Angular standalone client and an Express API. PostgreSQL is the only database target. The diagram below shows the intended dependency direction; the current implementation gaps are listed in the boundary audit below.

```mermaid
flowchart LR
  Browser --> Nginx
  Nginx --> Angular
  Nginx -->|/api and /health| Express
  Express --> UseCases
  UseCases --> Domain
  UseCases --> PrismaAdapter
  PrismaAdapter --> PostgreSQL
```

The application includes identity, administration, countries, warehouses, shipments, dashboard, team approvals, resources, messaging, and platform health. Role details marked UNKNOWN in `project_spec.md` remain unresolved until confirmed.

## Current boundary audit

The backend source graph currently has no import cycles, and domain folders do not import HTTP or persistence adapters. The Clean Architecture boundary is not fully satisfied: application services import the Prisma client directly, while country/warehouse HTTP routes also call application services owned by other modules. The static gates are implemented in `backend/scripts/quality-gates.mjs`; track the refactor and validation in `tasks.md` B14. See [`CONVENTIONS.md`](CONVENTIONS.md) for current quality commands and coding conventions.
