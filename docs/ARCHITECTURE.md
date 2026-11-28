# Vectra Core architecture

The project is a modular monolith split into an Angular standalone client and an Express API. PostgreSQL is the only database target. HTTP handlers and Angular pages stay at the edges; business rules belong in domain/application modules, with persistence behind infrastructure adapters.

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

The initial foundation only provides the API process, database connectivity, health route, and frontend shell. Feature modules are added vertically after the foundation is reviewed. Role details marked UNKNOWN in `project_spec.md` remain unresolved until confirmed.
