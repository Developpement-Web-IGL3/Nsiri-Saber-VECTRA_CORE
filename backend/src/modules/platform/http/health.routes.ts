import { Router } from 'express';
import { prisma } from '../../../infrastructure/database/prisma-client.js';

export function createHealthRouter(
  checkDatabase: () => Promise<unknown> = () => prisma.$queryRaw`SELECT 1`,
) {
  const router = Router();

  router.get('/', async (_request, response) => {
    try {
      await checkDatabase();
      response.status(200).json({ status: 'ok', database: 'connected' });
    } catch {
      response.status(503).json({ status: 'unavailable', database: 'disconnected' });
    }
  });

  return router;
}

export const healthRouter = createHealthRouter();
