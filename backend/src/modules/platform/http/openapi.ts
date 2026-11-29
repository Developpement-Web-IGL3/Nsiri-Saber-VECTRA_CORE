import swaggerUi from "swagger-ui-express";

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Vectra Core API",
    version: "0.1.0",
    description: "Platform health and logistics operations API.",
  },
  paths: {
    "/api/company/members": {
      get: {
        summary: "List members of the authenticated president's company",
        operationId: "listCompanyMembers",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Company members excluding the authenticated president" },
          "401": { description: "Authentication required" },
          "403": { description: "PDG role and active company account required" },
        },
      },
    },
    "/api/company/members/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      patch: {
        summary: "Approve or suspend a member of the authenticated president's company",
        operationId: "updateCompanyMemberStatus",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                additionalProperties: false,
                required: ["status"],
                properties: { status: { type: "string", enum: ["ACTIF", "SUSPENDU"] } },
              },
            },
          },
        },
        responses: {
          "200": { description: "Member status updated" },
          "400": { description: "Invalid member identifier or status" },
          "401": { description: "Authentication required" },
          "403": { description: "PDG role and active company account required" },
          "404": { description: "Member not found in the president's company" },
        },
      },
    },
    "/api/resources": {
      get: {
        summary: "List resources in the authenticated member's company",
        operationId: "listResources",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Company resource inventory" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
        },
      },
      post: {
        summary: "Create a resource for the authenticated member's company",
        operationId: "createResource",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ResourceInput" } } } },
        responses: {
          "201": { description: "Resource created" },
          "400": { description: "Invalid resource data" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
        },
      },
    },
    "/api/resources/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      put: {
        summary: "Update a resource in the authenticated member's company",
        operationId: "updateResource",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ResourceUpdate" } } } },
        responses: {
          "200": { description: "Resource updated" },
          "400": { description: "Invalid resource identifier or data" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
          "404": { description: "Resource not found in this company" },
        },
      },
      delete: {
        summary: "Remove a resource from the authenticated member's company",
        operationId: "deleteResource",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Resource removed" },
          "400": { description: "Invalid resource identifier" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
          "404": { description: "Resource not found in this company" },
        },
      },
    },
    "/api/messages/people": {
      get: {
        summary: "List active colleagues in the authenticated member's company",
        operationId: "listMessagePeople",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Active colleagues available as message recipients" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
        },
      },
    },
    "/api/messages/inbox": {
      get: {
        summary: "List messages received by the authenticated member",
        operationId: "listMessageInbox",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Received messages in reverse chronological order" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
        },
      },
    },
    "/api/messages/sent": {
      get: {
        summary: "List messages sent by the authenticated member",
        operationId: "listSentMessages",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Sent messages in reverse chronological order" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
        },
      },
    },
    "/api/messages": {
      post: {
        summary: "Send a message to an active colleague in the same company",
        operationId: "sendMessage",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/MessageInput" } } } },
        responses: {
          "201": { description: "Message sent" },
          "400": { description: "Invalid message data" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
          "404": { description: "Recipient is not an active colleague in this company" },
        },
      },
    },
    "/api/messages/{id}/read": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      patch: {
        summary: "Mark a received message as read",
        operationId: "markReceivedMessageRead",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Received message with its read timestamp; repeated calls are idempotent" },
          "400": { description: "Invalid message identifier" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company member account required" },
          "404": { description: "Message not found in this member's inbox" },
        },
      },
    },
    "/api/dashboard/overview": {
      get: {
        summary: "Get tenant and site-scoped executive dashboard aggregates",
        operationId: "getDashboardOverview",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": { description: "Warehouse capacity, active shipment totals, estimated duties, status and destination distributions, and recent shipment updates" },
          "401": { description: "Authentication required" },
          "403": { description: "Active company account required" },
        },
      },
    },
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
        responses: { "200": { description: "Warehouse archived" }, "401": { description: "Authentication required" }, "403": { description: "PDG access required" }, "404": { description: "Warehouse not found" }, "409": { description: "Warehouse has active shipments or a concurrent update conflict" } },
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
        parameters: [
          { name: "direction", in: "query", schema: { type: "string", enum: ["incoming", "outgoing", "all"], default: "all" } },
          { name: "statut", in: "query", schema: { $ref: "#/components/schemas/ShipmentStatus" } },
          { name: "search", in: "query", schema: { type: "string", maxLength: 100 } },
        ],
        responses: { "200": { description: "Visible warehouse shipments" }, "400": { description: "Invalid filter" }, "401": { description: "Authentication required" }, "404": { description: "Warehouse not found in this company or scope" } },
      },
    },
    "/api/shipments": {
      get: {
        summary: "List shipments visible to the signed-in user",
        operationId: "listShipments",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "statut", in: "query", schema: { $ref: "#/components/schemas/ShipmentStatus" } },
          { name: "search", in: "query", schema: { type: "string", maxLength: 100 } },
        ],
        responses: { "200": { description: "Tenant shipments in the user's site scope" }, "400": { description: "Invalid filter" }, "401": { description: "Authentication required" }, "403": { description: "Company account required" } },
      },
      post: {
        summary: "Create a shipment and reserve destination capacity",
        operationId: "createShipment",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ShipmentInput" } } } },
        responses: { "201": { description: "Shipment created" }, "400": { description: "Invalid shipment or identical route sites" }, "401": { description: "Authentication required" }, "403": { description: "Company or site access required" }, "404": { description: "Warehouse not found in this company or scope" }, "409": { description: "Reference already used or destination capacity unavailable" } },
      },
    },
    "/api/shipments/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1 } }],
      get: {
        summary: "Get a shipment in the signed-in company and site scope",
        operationId: "getShipment",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Shipment details" }, "401": { description: "Authentication required" }, "404": { description: "Shipment not found in this company or scope" } },
      },
      patch: {
        summary: "Update shipment fields and reconcile destination capacity",
        operationId: "updateShipment",
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/ShipmentUpdate" } } } },
        responses: { "200": { description: "Shipment updated" }, "400": { description: "Invalid shipment data" }, "401": { description: "Authentication required" }, "404": { description: "Shipment or warehouse not found in this company or scope" }, "409": { description: "Reference conflict, capacity unavailable, or concurrent update" } },
      },
      delete: {
        summary: "Delete a shipment and release destination capacity",
        operationId: "deleteShipment",
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Shipment deleted and capacity released" }, "401": { description: "Authentication required" }, "404": { description: "Shipment not found in this company or scope" }, "409": { description: "Concurrent capacity update conflict" } },
      },
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      ResourceStatus: { type: "string", enum: ["DISPONIBLE", "UTILISEE", "MAINTENANCE"] },
      ResourceInput: {
        type: "object",
        additionalProperties: false,
        required: ["nom", "categorie"],
        properties: {
          nom: { type: "string", minLength: 2, maxLength: 120 },
          categorie: { type: "string", minLength: 2, maxLength: 60 },
          description: { type: ["string", "null"], maxLength: 1000 },
          quantite: { type: "integer", minimum: 0, maximum: 1000000, default: 1 },
          unite: { type: "string", minLength: 1, maxLength: 24, default: "unité" },
          emplacement: { type: ["string", "null"], maxLength: 120 },
          statut: { $ref: "#/components/schemas/ResourceStatus", default: "DISPONIBLE" },
        },
      },
      ResourceUpdate: {
        type: "object",
        additionalProperties: false,
        minProperties: 1,
        properties: {
          nom: { type: "string", minLength: 2, maxLength: 120 },
          categorie: { type: "string", minLength: 2, maxLength: 60 },
          description: { type: ["string", "null"], maxLength: 1000 },
          quantite: { type: "integer", minimum: 0, maximum: 1000000 },
          unite: { type: "string", minLength: 1, maxLength: 24 },
          emplacement: { type: ["string", "null"], maxLength: 120 },
          statut: { $ref: "#/components/schemas/ResourceStatus" },
        },
      },
      MessageInput: {
        type: "object",
        additionalProperties: false,
        required: ["recipientId", "sujet", "contenu"],
        properties: {
          recipientId: { type: "integer", minimum: 1 },
          sujet: { type: "string", minLength: 1, maxLength: 160 },
          contenu: { type: "string", minLength: 1, maxLength: 10000 },
        },
      },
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
      ShipmentStatus: { type: "string", enum: ["EN_PREPARATION", "EN_TRANSIT", "DEDOUANEMENT", "LIVRE"] },
      ShipmentInput: {
        type: "object", additionalProperties: false,
        required: ["referenceCargaison", "entrepotDepartId", "entrepotArriveeId", "valeurMarchandise", "volumeUnites"],
        properties: {
          referenceCargaison: { type: "string", minLength: 3, maxLength: 80 },
          entrepotDepartId: { type: "integer", minimum: 1 },
          entrepotArriveeId: { type: "integer", minimum: 1, description: "Must differ from entrepotDepartId." },
          valeurMarchandise: { type: "number", exclusiveMinimum: 0 },
          volumeUnites: { type: "integer", minimum: 1 },
          statut: { $ref: "#/components/schemas/ShipmentStatus", default: "EN_PREPARATION" },
          dateExpedition: { type: "string", format: "date-time" },
        },
      },
      ShipmentUpdate: {
        type: "object", additionalProperties: false, minProperties: 1,
        properties: {
          referenceCargaison: { type: "string", minLength: 3, maxLength: 80 },
          entrepotDepartId: { type: "integer", minimum: 1 },
          entrepotArriveeId: { type: "integer", minimum: 1 },
          valeurMarchandise: { type: "number", exclusiveMinimum: 0 },
          volumeUnites: { type: "integer", minimum: 1 },
          statut: { $ref: "#/components/schemas/ShipmentStatus" },
          dateExpedition: { type: "string", format: "date-time" },
        },
      },
    },
  },
} as const;

export const swaggerUiMiddleware = [
  ...swaggerUi.serve,
  swaggerUi.setup(openApiDocument),
];
