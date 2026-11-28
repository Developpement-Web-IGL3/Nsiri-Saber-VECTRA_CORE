# Platform API

The API base path is `/`. The initial platform release exposes only health and OpenAPI documentation; business routes are added with their vertical features.

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health/` | Public | Executes `SELECT 1`; returns 200 when PostgreSQL is reachable and 503 otherwise. |
| GET | `/swagger` | Public | Interactive Swagger UI. |
| GET | `/swagger.json` | Public | OpenAPI document for the implemented platform routes. |

The JSON body limit is 64 KiB. Helmet headers are enabled and CORS allows only `FRONTEND_ORIGIN`.
