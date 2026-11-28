import swaggerUi from "swagger-ui-express";

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Vectra Core API",
    version: "0.1.0",
    description: "Platform health and logistics operations API.",
  },
  paths: {
    "/health/": {
      get: {
        summary: "Check API and PostgreSQL availability",
        operationId: "getHealth",
        responses: {
          "200": {
            description: "API and database are available",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    database: { type: "string", example: "connected" },
                  },
                  required: ["status", "database"],
                },
              },
            },
          },
          "503": { description: "Database is unavailable" },
        },
      },
    },
  },
} as const;

export const swaggerUiMiddleware = [
  ...swaggerUi.serve,
  swaggerUi.setup(openApiDocument),
];
