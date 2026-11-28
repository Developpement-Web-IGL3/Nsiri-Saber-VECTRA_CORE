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
    "/api/countries": {
      get: {
        summary: "List countries in the signed-in company",
        operationId: "listCountries",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Tenant countries" }, "401": { description: "Authentication required" }, "403": { description: "Company account required" } },
      },
      post: {
        summary: "Create a country (PDG only)",
        operationId: "createCountry",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CountryInput" } } },
        },
        responses: { "201": { description: "Country created" }, "400": { description: "Invalid country data" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "409": { description: "ISO code already exists for this company" } },
      },
    },
    "/api/countries/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      get: {
        summary: "Get a country in the signed-in company",
        operationId: "getCountry",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Country details" }, "401": { description: "Authentication required" }, "404": { description: "Country not found in this company" } },
      },
      put: {
        summary: "Update a country (PDG only)",
        operationId: "updateCountry",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/CountryUpdate" } } },
        },
        responses: { "200": { description: "Country updated" }, "400": { description: "Invalid country data" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "404": { description: "Country not found in this company" }, "409": { description: "ISO code already exists for this company" } },
      },
      delete: {
        summary: "Delete a country (PDG only)",
        operationId: "deleteCountry",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Country deleted" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "404": { description: "Country not found in this company" }, "409": { description: "Country still has warehouses" } },
      },
    },
    "/api/countries/{countryId}/warehouses": {
      parameters: [{ name: "countryId", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      get: {
        summary: "List warehouses for a country",
        operationId: "listCountryWarehouses",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Company warehouses in the country" }, "401": { description: "Authentication required" }, "404": { description: "Country not found in this company" } },
      },
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      CountryInput: {
        type: "object",
        additionalProperties: false,
        required: ["nomPays", "codeIso", "taxeDouanierePourcentage", "directeurZone", "budgetInfrastructure"],
        properties: {
          nomPays: { type: "string", minLength: 2, maxLength: 100 },
          codeIso: { type: "string", pattern: "^[A-Z]{2}$" },
          taxeDouanierePourcentage: { type: "number", minimum: 0, maximum: 100 },
          directeurZone: { type: "string", minLength: 2, maxLength: 120 },
          budgetInfrastructure: { type: "number", minimum: 0 },
        },
      },
      CountryUpdate: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
          nomPays: { type: "string", minLength: 2, maxLength: 100 },
          codeIso: { type: "string", pattern: "^[A-Z]{2}$" },
          taxeDouanierePourcentage: { type: "number", minimum: 0, maximum: 100 },
          directeurZone: { type: "string", minLength: 2, maxLength: 120 },
          budgetInfrastructure: { type: "number", minimum: 0 },
        },
      },
    },
  },
} as const;

export const swaggerUiMiddleware = [
  ...swaggerUi.serve,
  swaggerUi.setup(openApiDocument),
];
