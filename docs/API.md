# API

The Express API listens on port `5000` by default. The JSON request body limit is `64 KiB`; Helmet sets security headers, and CORS allows the configured `FRONTEND_ORIGIN` and `SWAGGER_ORIGIN` only.

## Discovery and availability

| Method | Path | Access | Result |
|---|---|---|---|
| GET | `/health/` | Public | Probes PostgreSQL with `SELECT 1`; returns 200 when connected and 503 when unavailable. |
| GET | `/swagger.json` | Public | OpenAPI 3.1 document for registered API routes and request contracts. |

Swagger UI is available at <http://localhost:4200/swagger/> through the frontend Nginx proxy; the standalone `swagger-ui` Compose service is also available directly at <http://localhost:8081/>. It loads the OpenAPI JSON from `http://localhost:5000/swagger.json` and sends interactive requests to the API.

The route-to-OpenAPI test compares registered Express operations with the published document to catch missing paths or methods. Operations document their known validation, authentication, permission, not-found, conflict, and rate-limit responses. Each operation also documents the generic server-error fallback.

## Business routes

| Area | Methods and paths | Access |
|---|---|---|
| Authentication | `GET /api/auth/companies`, `POST /api/auth/register`, `POST /api/auth/login` | Public; registration limited to 5 requests/hour and login to 10 requests/15 minutes. |
| System administration | `GET/POST /api/admin/companies`, `GET /api/admin/users`, `PATCH /api/admin/users/:id` | ADMIN |
| Team approvals | `GET /api/company/members`, `PATCH /api/company/members/:id` | PDG in the same company |
| Countries | `GET/POST /api/countries`, `GET /api/countries/:id`, `PUT/DELETE /api/countries/:id`, `GET /api/countries/:countryId/warehouses` | Member reads; PDG mutations |
| Warehouses | `GET/POST /api/warehouses`, `GET /api/warehouses/:id`, `PATCH/DELETE /api/warehouses/:id`, `GET/PUT /api/warehouses/:id/assignments`, `GET /api/warehouses/:id/shipments` | Tenant and warehouse scope; PDG mutations |
| Shipments | `GET/POST /api/shipments`, `GET/PATCH/DELETE /api/shipments/:id` | Active tenant member and applicable warehouse scope |
| Dashboard | `GET /api/dashboard/overview` | Active tenant member |
| Company resources | `GET/POST /api/resources`, `PUT/DELETE /api/resources/:id` | Active tenant member |
| Internal messages | `GET /api/messages/people`, `GET /api/messages/inbox`, `GET /api/messages/sent`, `POST /api/messages`, `PATCH /api/messages/:id/read` | Active tenant member; recipient and tenant scopes enforced by the API |
| Team tasks | `GET /api/tasks/assignees`, `GET/POST /api/tasks`, `PATCH /api/tasks/:id/status` | CHEF_EQUIPE assigns tasks to active EMPLOYE users in the same company; each employee reads and updates only their own task status |

Task assignments include a title, optional instructions, priority (`LOW`, `NORMAL`, `HIGH`, `URGENT`) and deadline. Employees can set status to `TODO`, `IN_PROGRESS`, `BLOCKED` or `DONE`; their team lead sees those updates on assigned tasks.

The OpenAPI document is the detailed contract for request fields, validation bounds, and known response codes. Tenant identifiers come from the authenticated user, not request bodies.

## Errors and logs

Known identity and validation errors return their documented status and JSON error object. Unexpected errors return HTTP 500 with `{ "error": { "code": "INTERNAL_ERROR", "message": "An unexpected error occurred." } }`. The API emits a JSON error log with the HTTP method, path, and error type; it does not log the exception message or request body.
