import { Router } from 'express';
import { requireAuth, requireRoles } from '../../identity/http/auth.middleware.js';
import { IdentityError } from '../../identity/application/identity.service.js';
import { listCompanyMembers, updateCompanyMemberStatus } from '../application/team.service.js';
import { teamMemberParamsSchema, updateTeamMemberSchema } from '../domain/team.schemas.js';

export const teamRouter = Router();
teamRouter.use(requireAuth, requireRoles('PDG'));

teamRouter.use((_request, response, next) => {
  const user = response.locals.authUser;
  if (!user?.companyId) {
    return response
      .status(403)
      .json({ error: { code: 'COMPANY_REQUIRED', message: 'Un compte d’entreprise est requis.' } });
  }
  return next();
});

teamRouter.get('/members', async (_request, response, next) => {
  const user = response.locals.authUser;
  try {
    response.json(await listCompanyMembers(user.companyId!, user.id));
  } catch (error) {
    next(error);
  }
});

teamRouter.patch('/members/:id', async (request, response, next) => {
  const params = teamMemberParamsSchema.safeParse(request.params);
  if (!params.success) {
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  }
  const body = updateTeamMemberSchema.safeParse(request.body);
  if (!body.success) {
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Statut invalide.',
        details: body.error.flatten(),
      },
    });
  }

  const user = response.locals.authUser;
  try {
    response.json(
      await updateCompanyMemberStatus(user.companyId!, user.id, params.data.id, body.data.status),
    );
  } catch (error) {
    if (error instanceof IdentityError)
      return response
        .status(error.status)
        .json({ error: { code: error.code, message: error.message } });
    return next(error);
  }
});
