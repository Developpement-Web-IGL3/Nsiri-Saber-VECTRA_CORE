import { Router } from 'express';
import { IdentityError } from '../../identity/application/identity.service.js';
import {
  requireAuth,
  requireRoles,
  type AuthenticatedUser,
} from '../../identity/http/auth.middleware.js';
import { getDashboardOverview } from '../application/dashboard.service.js';

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth, requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'));

dashboardRouter.get('/overview', async (_request, response, next) => {
  try {
    const user = response.locals.authUser as AuthenticatedUser | undefined;
    if (!user?.companyId)
      throw new IdentityError(403, 'COMPANY_REQUIRED', "Un compte d'entreprise est requis.");
    response.json(await getDashboardOverview(user.companyId, user));
  } catch (error) {
    next(error);
  }
});
