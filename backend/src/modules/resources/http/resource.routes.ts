import { Router, type Response } from 'express';
import { ApplicationError } from '../../../shared/application-error.js';
import { requireAuth, requireRoles } from '../../identity/index.js';
import type { AuthenticatedUser } from '../../../shared/authenticated-user.js';
import {
  createResource,
  deleteResource,
  listResources,
  updateResource,
} from '../application/resource.service.js';
import {
  createResourceSchema,
  resourceIdParamsSchema,
  updateResourceSchema,
} from '../domain/resource.schemas.js';

export const resourceRouter = Router();
resourceRouter.use(requireAuth, requireRoles('PDG', 'CHEF_EQUIPE', 'EMPLOYE'));

function memberFor(response: Response): AuthenticatedUser {
  const user = response.locals.authUser as AuthenticatedUser | undefined;
  if (!user?.companyId)
    throw new ApplicationError(403, 'COMPANY_REQUIRED', "Un compte d'entreprise est requis.");
  return user;
}

resourceRouter.get('/', async (_request, response, next) => {
  try {
    response.json(await listResources(memberFor(response).companyId!));
  } catch (error) {
    next(error);
  }
});

resourceRouter.post('/', async (request, response, next) => {
  const parsed = createResourceSchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    const user = memberFor(response);
    response.status(201).json(await createResource(user.companyId!, user.id, parsed.data));
  } catch (error) {
    next(error);
  }
});

resourceRouter.put('/:id', async (request, response, next) => {
  const params = resourceIdParamsSchema.safeParse(request.params);
  if (!params.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: params.error.flatten(),
      },
    });
  const parsed = updateResourceSchema.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Données invalides.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.json(
      await updateResource(params.data.id, memberFor(response).companyId!, parsed.data),
    );
  } catch (error) {
    next(error);
  }
});

resourceRouter.delete('/:id', async (request, response, next) => {
  const parsed = resourceIdParamsSchema.safeParse(request.params);
  if (!parsed.success)
    return response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Identifiant invalide.',
        details: parsed.error.flatten(),
      },
    });
  try {
    response.json(await deleteResource(parsed.data.id, memberFor(response).companyId!));
  } catch (error) {
    next(error);
  }
});
