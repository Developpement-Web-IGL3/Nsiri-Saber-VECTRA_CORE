import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { healthRouter } from "./modules/platform/http/health.routes.js";
import { authRouter, identityErrorHandler } from "./modules/identity/http/auth.routes.js";
import { adminRouter } from "./modules/admin/http/admin.routes.js";
import { countryRouter } from "./modules/countries/http/country.routes.js";
import { warehouseRouter } from "./modules/warehouses/http/warehouse.routes.js";
import { shipmentRouter } from "./modules/shipments/http/shipment.routes.js";
import { dashboardRouter } from "./modules/dashboard/http/dashboard.routes.js";
import { teamRouter } from "./modules/team/http/team.routes.js";
import { resourceRouter } from "./modules/resources/http/resource.routes.js";
import { messageRouter } from "./modules/messages/http/message.routes.js";
import { openApiDocument, swaggerUiMiddleware } from "./modules/platform/http/openapi.js";
import { apiErrorHandler } from "./modules/platform/http/api-error-handler.js";

export const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_ORIGIN }));
app.use(express.json({ limit: "64kb" }));
app.use("/health/", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/countries", countryRouter);
app.use("/api/warehouses", warehouseRouter);
app.use("/api/shipments", shipmentRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/company", teamRouter);
app.use("/api/resources", resourceRouter);
app.use("/api/messages", messageRouter);
app.get("/swagger.json", (_request, response) => response.json(openApiDocument));
app.use("/swagger", swaggerUiMiddleware);

app.use(identityErrorHandler);
app.use(apiErrorHandler);

app.use((_request, response) => {
  response.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } });
});
