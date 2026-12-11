import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { adminRouter } from './modules/admin/index.js';
import { countryRouter } from './modules/countries/index.js';
import { dashboardRouter } from './modules/dashboard/index.js';
import { authRouter } from './modules/identity/index.js';
import { messageRouter } from './modules/messages/index.js';
import {
  apiErrorHandler,
  applicationErrorHandler,
  healthRouter,
  openApiDocument,
} from './modules/platform/index.js';
import { resourceRouter } from './modules/resources/index.js';
import { shipmentRouter } from './modules/shipments/index.js';
import { taskRouter } from './modules/tasks/index.js';
import { teamRouter } from './modules/team/index.js';
import { warehouseRouter } from './modules/warehouses/index.js';

export const app = express();

// The API sits behind the single Nginx frontend container in Docker Compose.
// Trust that proxy so rate limiting can read the forwarded client address.
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: [env.FRONTEND_ORIGIN, env.SWAGGER_ORIGIN] }));
app.use(express.json({ limit: '64kb' }));
app.use('/health/', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/countries', countryRouter);
app.use('/api/warehouses', warehouseRouter);
app.use('/api/shipments', shipmentRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/company', teamRouter);
app.use('/api/resources', resourceRouter);
app.use('/api/messages', messageRouter);
app.use('/api/tasks', taskRouter);
app.get('/swagger.json', (_request, response) => response.json(openApiDocument));

app.use(applicationErrorHandler);
app.use(apiErrorHandler);

app.use((_request, response) => {
  response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
});
