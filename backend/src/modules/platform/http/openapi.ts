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
    "/api/warehouses": {
      get: {
        summary: "List active warehouses visible to the signed-in user",
        operationId: "listWarehouses",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "paysId", in: "query", required: false, schema: { type: "integer", minimum: 1 } }],
        responses: { "200": { description: "Tenant warehouses filtered by team-lead assignments" }, "400": { description: "Invalid filter" }, "401": { description: "Authentication required" }, "403": { description: "Company account required" } },
      },
      post: {
        summary: "Create a warehouse (PDG only)",
        operationId: "createWarehouse",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/WarehouseInput" } } } },
        responses: { "201": { description: "Warehouse created" }, "400": { description: "Invalid data or capacity bounds" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "404": { description: "Country not found in this company" } },
      },
    },
    "/api/warehouses/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      get: {
        summary: "Get a visible warehouse",
        operationId: "getWarehouse",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Warehouse details" }, "401": { description: "Authentication required" }, "404": { description: "Warehouse not found in this company or scope" } },
      },
      patch: {
        summary: "Update a warehouse (PDG only)",
        operationId: "updateWarehouse",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/WarehouseUpdate" } } } },
        responses: { "200": { description: "Warehouse updated" }, "400": { description: "Invalid data or capacity bounds" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "404": { description: "Warehouse or country not found" }, "409": { description: "Concurrent warehouse update conflict" } },
      },
      delete: {
        summary: "Archive a warehouse (PDG only)",
        operationId: "archiveWarehouse",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Warehouse archived" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "404": { description: "Warehouse not found" } },
      },
    },
    "/api/warehouses/{id}/assignments": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      get: {
        summary: "List active team leads and current site assignments (PDG only)",
        operationId: "getWarehouseAssignments",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Assignment candidates and selected user IDs" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "404": { description: "Warehouse not found" } },
      },
      put: {
        summary: "Replace site assignments (PDG only)",
        operationId: "setWarehouseAssignments",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/WarehouseAssignments" } } } },
        responses: { "200": { description: "Assignments saved" }, "400": { description: "Invalid or out-of-tenant user IDs" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "404": { description: "Warehouse not found" } },
      },
    },
    "/api/warehouses/{id}/shipments": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      get: {
        summary: "List shipments at a visible warehouse",
        operationId: "listWarehouseShipments",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Visible warehouse shipments" }, "401": { description: "Authentication required" }, "404": { description: "Warehouse not found in this company or scope" } },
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
      WarehouseInput: {
        type: "object",
        additionalProperties: false,
        required: ["paysId", "ville", "nomEntrepot", "capaciteTotale", "responsableSite"],
        properties: {
          paysId: { type: "integer", minimum: 1 },
          ville: { type: "string", minLength: 2, maxLength: 100 },
          nomEntrepot: { type: "string", minLength: 2, maxLength: 140 },
          capaciteActuelle: { type: "integer", minimum: 0, default: 0 },
          capaciteTotale: { type: "integer", minimum: 1 },
          responsableSite: { type: "string", minLength: 2, maxLength: 120 },
        },
      },
      WarehouseUpdate: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
          paysId: { type: "integer", minimum: 1 },
          ville: { type: "string", minLength: 2, maxLength: 100 },
          nomEntrepot: { type: "string", minLength: 2, maxLength: 140 },
          capaciteActuelle: { type: "integer", minimum: 0 },
          capaciteTotale: { type: "integer", minimum: 1 },
          responsableSite: { type: "string", minLength: 2, maxLength: 120 },
        },
      },
      WarehouseAssignments: {
        type: "object",
        additionalProperties: false,
        required: ["userIds"],
        properties: { userIds: { type: "array", uniqueItems: true, items: { type: "integer", minimum: 1 } } },
      },
    },
  },
} as const;

export const swaggerUiMiddleware = [
  ...swaggerUi.serve,
  swaggerUi.setup(openApiDocument),
];
