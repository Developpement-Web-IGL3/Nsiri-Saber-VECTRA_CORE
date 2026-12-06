import { Router } from 'express';
import { ApplicationError } from '../../../shared/application-error.js';
import { requireAuth, requireRoles } from '../../identity/index.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import { getDashboardOverview } from '../application/dashboard.service.js';

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth, requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'));

dashboardRouter.get('/overview', async (_request, response, next) => {
  try {
    const user = response.locals.authUser as AuthenticatedUser | undefined;
    if (!user?.companyId)
      throw new ApplicationError(403, 'COMPANY_REQUIRED', "Un compte d'entreprise est requis.");
    response.json(await getDashboardOverview(user.companyId, user));
  } catch (error) {
    next(error);
  }
});
